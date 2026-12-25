import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright';

const origin = process.env.AUDIT_ORIGIN || 'http://localhost:3000';
const chromePath = process.env.CHROME_PATH || (process.platform === 'darwin'
  ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
  : process.platform === 'win32' ? 'C:/Program Files/Google/Chrome/Application/chrome.exe' : undefined);
const output = path.join(os.tmpdir(), 'ijenge-responsive-review');
const viewports = [
  [320, 568], [375, 667], [390, 844], [430, 932], [768, 1024],
  [820, 1180], [844, 390], [1024, 768], [1280, 800], [1440, 900], [1920, 1080],
];
const categoryPaths = [
  '/products/wall-preparation', '/products/interior-emulsions',
  '/products/enamel-finishes', '/products/epoxy-coatings',
  '/products/automotive-paints', '/products/textured-exterior-finishes',
  '/products/water-pumps', '/products/roofing-sheets', '/products/gypsum-boards',
  '/products/metal-studs-channels', '/products/gyproc-filler',
  '/products/cornices', '/products/paint-brushes', '/products/artificial-turf',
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
  if (pathname === '/') await page.locator('.hero-top time[datetime]').waitFor({ state: 'attached' });
  if (pathname.startsWith('/book-a-call')) await page.locator('input[name="date"][min]:not([min=""])').waitFor();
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
  if (pathname === '/') {
    const clockFits = await page.locator('.hero-top time').evaluate((time) => {
      const panel = time.parentElement;
      const clock = panel.getBoundingClientRect();
      const top = document.querySelector('.hero-top').getBoundingClientRect();
      const search = document.querySelector('.hero-top button').getBoundingClientRect();
      if (innerWidth < 1024 && (clock.height > 46 || clock.width > 106 ||
        panel.closest('header').getBoundingClientRect().height > 78)) return false;
      return clock.width > 0 && clock.height > 0 && clock.bottom <= window.innerHeight &&
        Math.abs(clock.top - top.top) < 2 && Math.abs(clock.right - top.right) < 2 &&
        clock.left > search.right && panel.scrollWidth <= panel.clientWidth + 1 &&
        panel.scrollHeight <= panel.clientHeight + 1;
    });
    if (!clockFits) failures.push(`Clock placement or overflow at ${width}x${height}`);
    if (width <= 720) {
      const aligned = await page.locator('main > section:first-child a[href^="/products/"]').evaluateAll(links => {
        const tiles = links.map(link => link.getBoundingClientRect());
        return tiles.length === 3 && tiles.every((tile, index) =>
          Math.abs(tile.top - tiles[0].top) < 1 && (!index || tile.left > tiles[index - 1].right));
      });
      if (!aligned) failures.push(`Mobile material tiles overlap or misalign at ${width}x${height}`);
    }
  }
  const state = await page.evaluate(() => ({
    viewport: window.innerWidth,
    documentWidth: document.documentElement.scrollWidth,
    bodyWidth: document.body.scrollWidth,
    pageHeight: document.documentElement.scrollHeight,
    failedImages: Array.from(document.images).filter((image) => image.complete && image.naturalWidth === 0).map((image) => image.currentSrc),
    hamburger: (() => { const item = document.querySelector('.menu-toggle'); if (!item) return null; const rect = item.getBoundingClientRect(); return { width: Math.round(rect.width), height: Math.round(rect.height), display: getComputedStyle(item).display }; })(),
    desktopNavDisplay: getComputedStyle(document.querySelector('#home nav') || document.body).display,
    categoryColumns: document.querySelector('#catalog-range') ? getComputedStyle(document.querySelector('#catalog-range')).gridTemplateColumns : null,
    productActionCount: document.querySelectorAll('.product-actions a').length,
    smallTouchTargets: window.innerWidth <= 1023 ? Array.from(document.querySelectorAll('a,button,input,textarea,select,[role="button"]')).filter((item) => { const rect = item.getBoundingClientRect(); return rect.width > 0 && rect.height > 0 && (rect.width < 44 || rect.height < 44); }).map((item) => ({ label: (item.getAttribute('aria-label') || item.textContent || item.name || '').trim().replace(/\s+/g, ' ').slice(0, 32), width: Math.round(item.getBoundingClientRect().width), height: Math.round(item.getBoundingClientRect().height) })).slice(0, 15) : [],
  }));
  // Avoid changing inline styles on form controls while React is hydrating.
  await page.screenshot({ path: path.join(output, screenshotName), fullPage: true, animations: 'disabled', caret: 'initial' });
  return { route: pathname, viewport: `${width}x${height}`, status: response?.status(), ...state };
}

const results = [];
for (const [width, height] of viewports) results.push(await inspect('/', width, height, `home-${width}x${height}.png`));
for (const [width, height] of [[390, 844], [768, 1024], [1440, 900]]) {
  for (const route of ['/products', ...categoryPaths, '/book-a-call?product=Surface%20Water%20Pump']) results.push(await inspect(route, width, height, `${route.split('?')[0].split('/').at(-1)}-${width}x${height}.png`));
}

await page.setViewportSize({ width: 390, height: 844 });
await page.goto(origin, { waitUntil: 'domcontentloaded' });
await page.locator('.menu-toggle:enabled').waitFor();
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
const homeProducts = page.locator('#products');
if (await homeProducts.locator('article').count() !== 6) failures.push('expected six cards in the homepage catalog');
await homeProducts.getByRole('button', { name: 'Page 2' }).click();
await homeProducts.getByRole('button', { name: /Fast Dry Autopaint/ }).waitFor();
const expandFilters = homeProducts.getByRole('button', { name: 'Show all product filters' });
await expandFilters.click();
if (await page.locator('#product-filters').evaluate(row => row.clientHeight < 90 || row.scrollWidth > row.clientWidth + 1)) {
  failures.push('mobile product filters did not expand into view');
}
await homeProducts.getByRole('button', { name: 'Water pumps', exact: true }).click();
await expandFilters.waitFor();
if (!(await homeProducts.getByRole('button', { name: 'Water pumps', exact: true }).evaluate(item => {
  const bounds = item.parentElement.getBoundingClientRect();
  const button = item.getBoundingClientRect();
  return button.left >= bounds.left && button.right <= bounds.right;
}))) failures.push('selected product filter is offscreen');
if (await homeProducts.locator('article').count() !== 1 || new URL(page.url()).hash !== '#products') {
  failures.push('homepage filter did not show water pumps in place');
}
await homeProducts.getByRole('button', { name: /Surface Water Pump/ }).click();
const homePreview = homeProducts.getByRole('dialog');
for (const action of ['quote', 'whatsapp', 'call']) {
  if (!(await homePreview.locator(`.product-action-${action}`).isVisible())) failures.push(`missing homepage ${action} action`);
}
await homePreview.locator('.product-action-quote').click();
await page.waitForURL('**/#contact');
if (await page.locator('[name="materials"]').inputValue() !== 'Surface Water Pump') {
  failures.push('homepage quote did not prefill the selected product');
}
await page.goto(`${origin}/products`, { waitUntil: 'domcontentloaded' });
const cards = page.locator('#catalog-range article');
if (await cards.count() !== 6) failures.push('expected six cards on the first catalog page');
await page.getByRole('link', { name: 'Page 2', exact: true }).click();
await page.waitForURL('**/products?page=2#catalog-range');
await page.getByRole('navigation', { name: 'Filter products' }).getByText('Water pumps').click();
await page.waitForURL('**/products?range=water-pumps');
if (await cards.count() !== 1) failures.push('water pump filter did not reset the catalog page');
await cards.getByRole('button', { name: /Surface Water Pump/ }).click();
const preview = page.getByRole('dialog', { name: 'Surface Water Pump' });
await preview.waitFor({ timeout: 5000 });
if (await preview.locator('.product-actions a').count() !== 3) failures.push('missing product preview actions');
await page.keyboard.press('Escape');
await preview.waitFor({ state: 'hidden' });
await page.goto(`${origin}/products/interior-emulsions`, { waitUntil: 'domcontentloaded' });
if (!(await page.getByRole('heading', { name: 'Interior Emulsions' }).isVisible())) failures.push('category page heading missing');
await page.goto(`${origin}/products/water-pumps`, { waitUntil: 'domcontentloaded' });
const productQuote = page.locator('.catalog-product .product-action-quote').first();
const productWhatsApp = page.locator('.catalog-product .product-action-whatsapp').first();
const quoteDestination = new URL(await productQuote.getAttribute('href'), origin);
if (quoteDestination.searchParams.get('material') !== 'Surface Water Pump') failures.push('product quote link does not select the correct material');
const whatsappDestination = new URL(await productWhatsApp.getAttribute('href'));
const whatsappMessage = whatsappDestination.searchParams.get('text') || '';
if (!whatsappMessage.includes('Surface Water Pump') || !whatsappMessage.includes('current price and availability')) failures.push('product WhatsApp message is missing product or enquiry details');
await productQuote.click();
await page.waitForFunction(() => document.querySelector('input[name="materials"]')?.value === 'Surface Water Pump', null, { timeout: 5000 }).catch(() => failures.push('product quote action did not prefill the quote form'));
await page.goto(`${origin}/book-a-call?product=Surface%20Water%20Pump`, { waitUntil: 'domcontentloaded' });
if (await page.locator('input[name="product"]').inputValue() !== 'Surface Water Pump') failures.push('book-a-call route did not prefill the product');
const callDate = page.locator('input[name="date"]');
if (await callDate.getAttribute('type') !== 'date') failures.push('book-a-call date picker is missing');
await page.locator('input[name="date"][min]:not([min=""])').waitFor({ timeout: 5000 });
const earliestCallDate = await callDate.getAttribute('min');
if (!earliestCallDate) failures.push('book-a-call date picker allows dates before today');
for (const [name, value] of [['name', 'Test Customer'], ['phone', '+254700000000'], ['date', earliestCallDate || '']]) await page.locator(`input[name="${name}"]`).fill(value);
await page.locator('.call-booking-submit').click();
await page.getByRole('link', { name: /Send request on WhatsApp/i }).waitFor({ timeout: 3000 }).catch(() => failures.push('call booking did not prepare a WhatsApp request'));
const callLink = await page.locator('.call-booking-whatsapp').getAttribute('href');
const callMessage = callLink ? new URL(callLink).searchParams.get('text') || '' : '';
if (!callMessage.includes('Surface Water Pump') || !callMessage.includes('Test Customer') || !callMessage.includes('Preferred day:')) failures.push('call booking WhatsApp message is missing booking details');
await page.goto(origin, { waitUntil: 'domcontentloaded' });
const residentialToggle = page.locator('.project-trigger').first();
await residentialToggle.click();
await page.locator('#application-detail-panel').waitFor({ timeout: 5000 });
if (await residentialToggle.getAttribute('aria-expanded') !== 'true') failures.push('industry card did not expose expanded state');
if (!(await page.locator('#application-detail-panel').getByText(/Hada gypsum boards/i).count())) failures.push('industry detail panel did not show residential material details');
await page.locator('#application-detail-panel').getByRole('link', { name: /Discuss your project/i }).click();
if (new URL(page.url()).hash !== '#contact') failures.push('industry detail CTA did not reach the quote section');
await page.goto(origin, { waitUntil: 'domcontentloaded' });
if (await homeProducts.getByRole('link', { name: /Get quote for/ }).count() !== 6) failures.push('homepage quote links are missing');
if (!(await page.locator('a[href="tel:+254711338518"]').count())) failures.push('phone link is missing or incorrect');
if (!(await page.locator('a[href="mailto:Ijengekenya@gmail.com"]').count())) failures.push('company email link is missing or incorrect');
if (!(await page.locator('a[href="https://wa.me/254711338518"]').count())) failures.push('WhatsApp link is missing or incorrect');
const quoteForm = page.locator('#contact form');
await quoteForm.locator('button[type="submit"]:enabled').waitFor();
if (!(await quoteForm.evaluate((form) => !form.checkValidity()))) failures.push('quote form allows empty required fields');
for (const [name, value] of [['name', 'Test Customer'], ['phone', '+254700000000'], ['email', 'test@example.com'], ['materials', 'Cement'], ['location', 'Nairobi']]) {
  await quoteForm.locator(`[name="${name}"]`).fill(value);
}
if (!(await quoteForm.evaluate((form) => form.checkValidity()))) failures.push('quote form rejects valid required fields');
await quoteForm.getByRole('button', { name: /Prepare quote request/i }).click();
const draft = quoteForm.getByRole('link', { name: /Open quote in WhatsApp/i });
const quoteUrl = new URL(await draft.getAttribute('href', { timeout: 5000 }).catch(() => 'about:blank'));
const quoteMessage = quoteUrl.searchParams.get('text') || '';
if (quoteUrl.origin !== 'https://wa.me' || quoteUrl.pathname !== '/254711338518' ||
    !['Test Customer', '+254700000000', 'test@example.com', 'Cement', 'Nairobi'].every(value => quoteMessage.includes(value))) {
  failures.push('quote draft is missing required details or has an incorrect recipient');
}
await quoteForm.locator('[name="quantity"]').fill('4');
if (await draft.count()) failures.push('editing the quote form left an outdated WhatsApp draft');
const whatsapp = await page.locator('.form-submit .whatsapp-link').getAttribute('href');
if (!whatsapp?.startsWith('https://wa.me/')) failures.push('WhatsApp action does not have a wa.me destination');

console.log(JSON.stringify({ screenshots: output, results, failures: failures.slice(0, 20), failureCount: failures.length }, null, 2));
await browser.close();
if (results.some((result) => result.status !== 200 || result.documentWidth > result.viewport + 1 || result.bodyWidth > result.viewport + 1 || result.failedImages.length) || failures.length) process.exitCode = 1;
