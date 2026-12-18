import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright';

const origin = process.env.AUDIT_ORIGIN || 'http://localhost:3000';
const chromePath = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const output = path.join(os.tmpdir(), 'ijenge-responsive-review');
const viewports = [
  [320, 568], [375, 667], [390, 844], [430, 932], [768, 1024],
  [820, 1180], [844, 390], [1024, 768], [1280, 800], [1440, 900], [1920, 1080],
];
const categoryPaths = [
  '/products/wall-preparation', '/products/interior-emulsions',
  '/products/enamel-finishes', '/products/epoxy-coatings',
  '/products/automotive-paints', '/products/textured-exterior-finishes',
];

await fs.mkdir(output, { recursive: true });
const browser = await chromium.launch({ headless: true, executablePath: chromePath, args: ['--no-sandbox'] });
const page = await browser.newPage({ deviceScaleFactor: 1 });
const failures = [];
page.on('pageerror', (error) => failures.push(`page error: ${error.message}`));
page.on('console', (message) => { if (message.type() === 'error') failures.push(`console: ${message.text()}`); });
page.on('response', (response) => { if (response.status() >= 400) failures.push(`HTTP ${response.status()}: ${response.url()}`); });

async function inspect(pathname, width, height, screenshotName) {
  await page.setViewportSize({ width, height });
  const response = await page.goto(`${origin}${pathname}`, { waitUntil: 'domcontentloaded' });
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += 700) {
      window.scrollTo({ top: y, behavior: 'instant' });
      await new Promise((resolve) => setTimeout(resolve, 45));
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
    await Promise.race([
      Promise.all(Array.from(document.images, (image) => image.decode().catch(() => undefined))),
      new Promise((resolve) => setTimeout(resolve, 5000)),
    ]);
    await document.fonts.ready;
  });
  const state = await page.evaluate(() => ({
    viewport: window.innerWidth,
    documentWidth: document.documentElement.scrollWidth,
    bodyWidth: document.body.scrollWidth,
    pageHeight: document.documentElement.scrollHeight,
    failedImages: Array.from(document.images).filter((image) => image.complete && image.naturalWidth === 0).map((image) => image.currentSrc),
    hamburger: (() => { const item = document.querySelector('.menu-toggle'); if (!item) return null; const rect = item.getBoundingClientRect(); return { width: Math.round(rect.width), height: Math.round(rect.height), display: getComputedStyle(item).display }; })(),
    railDisplay: getComputedStyle(document.querySelector('.rail') || document.body).display,
    categoryColumns: document.querySelector('.category-grid') ? getComputedStyle(document.querySelector('.category-grid')).gridTemplateColumns : null,
    smallTouchTargets: window.innerWidth <= 1023 ? Array.from(document.querySelectorAll('a,button,input,textarea,select,[role="button"]')).filter((item) => { const rect = item.getBoundingClientRect(); return rect.width > 0 && rect.height > 0 && (rect.width < 44 || rect.height < 44); }).map((item) => ({ label: (item.getAttribute('aria-label') || item.textContent || item.name || '').trim().replace(/\s+/g, ' ').slice(0, 32), width: Math.round(item.getBoundingClientRect().width), height: Math.round(item.getBoundingClientRect().height) })).slice(0, 15) : [],
  }));
  await page.screenshot({ path: path.join(output, screenshotName), fullPage: true, animations: 'disabled' });
  return { route: pathname, viewport: `${width}x${height}`, status: response?.status(), ...state };
}

const results = [];
for (const [width, height] of viewports) results.push(await inspect('/', width, height, `home-${width}x${height}.png`));
for (const [width, height] of [[390, 844], [768, 1024], [1440, 900]]) {
  for (const route of categoryPaths) results.push(await inspect(route, width, height, `${route.split('/').at(-1)}-${width}x${height}.png`));
}

await page.setViewportSize({ width: 390, height: 844 });
await page.goto(origin, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(500);
const menu = page.getByRole('button', { name: 'Open menu' });
if (await menu.isVisible()) {
  await menu.click();
  await page.waitForTimeout(300);
  const menuExpanded = await page.locator('.menu-toggle').getAttribute('aria-expanded');
  if (menuExpanded !== 'true') failures.push('mobile/tablet menu did not expand');
  if (menuExpanded === 'true') {
    await page.locator('.mobile-nav').getByRole('link', { name: 'Products' }).click();
    if (new URL(page.url()).hash !== '#products') failures.push('Products navigation did not reach the product section');
  }
}
await page.goto(`${origin}/products/interior-emulsions`, { waitUntil: 'domcontentloaded' });
if (!(await page.getByRole('heading', { name: 'Interior Emulsions' }).isVisible())) failures.push('category page heading missing');
await page.goto(origin, { waitUntil: 'domcontentloaded' });
const quoteForm = page.locator('#contact form');
if (!(await quoteForm.evaluate((form) => !form.checkValidity()))) failures.push('quote form allows empty required fields');
for (const [name, value] of [['name', 'Test Customer'], ['phone', '+254700000000'], ['email', 'test@example.com'], ['materials', 'Cement'], ['location', 'Nairobi']]) {
  await quoteForm.locator(`[name="${name}"]`).fill(value);
}
if (!(await quoteForm.evaluate((form) => form.checkValidity()))) failures.push('quote form rejects valid required fields');
await quoteForm.getByRole('button', { name: /Request my quote/i }).click();
await page.getByText(/not connected to a quote service yet/i).waitFor({ timeout: 3000 }).catch(() => failures.push('quote form feedback did not explain the missing backend integration'));
const whatsapp = await page.locator('.form-submit .whatsapp-link').getAttribute('href');
if (!whatsapp?.startsWith('https://wa.me/')) failures.push('WhatsApp action does not have a wa.me destination');

console.log(JSON.stringify({ screenshots: output, results, failures: failures.slice(0, 20), failureCount: failures.length }, null, 2));
await browser.close();
if (results.some((result) => result.status !== 200 || result.documentWidth > result.viewport + 1 || result.bodyWidth > result.viewport + 1 || result.failedImages.length) || failures.length) process.exitCode = 1;
