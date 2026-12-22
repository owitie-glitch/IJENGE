import { chromium, webkit } from 'playwright';
import { createRequire } from 'node:module';

const origin = process.env.AUDIT_ORIGIN || 'http://127.0.0.1:3000';
const chrome =
  process.env.CHROME_PATH ||
  (process.platform === 'darwin'
    ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
    : undefined);
const engine = process.env.AUDIT_BROWSER || 'chromium';
if (!['chromium', 'webkit'].includes(engine)) throw new Error('AUDIT_BROWSER must be chromium or webkit');
const browser =
  engine === 'webkit' ? await webkit.launch() : await chromium.launch({ executablePath: chrome });
const axe = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const page = await browser.newPage({ reducedMotion: 'reduce' });
const failures = [];
page.on('pageerror', (e) => failures.push(e.message));
page.setDefaultTimeout(10000);
const check = (condition, label) => {
  if (!condition) failures.push(label);
};
const focused = (selector) => page.evaluate((s) => document.activeElement.matches(s), selector);
async function visit(route) {
  const response = await page.goto(origin + route, { waitUntil: 'domcontentloaded' });
  check(response?.ok(), route + ' failed to load');
  if (route === '/') await page.locator('.project-trigger:enabled').first().waitFor();
  if (route.startsWith('/book-a-call')) await page.locator('input[type=date][min]:not([min=""])').waitFor();
  await page.evaluate(() => document.fonts.ready);
}
async function checkWidth(label) {
  const problems = await page.evaluate(() => {
    const selectors = 'h1,h2,h3,.project-title,button,summary,.product-actions a,.catalog-header';
    return [...document.querySelectorAll(selectors), document.documentElement]
      .filter((el) => el.clientWidth && el.scrollWidth > el.clientWidth + 2)
      .map((el) => [el.className || el.tagName, el.scrollWidth - el.clientWidth]);
  });
  check(!problems.length, label + ' overflow ' + JSON.stringify(problems));
}

async function scan(label) {
  if (!(await page.evaluate(() => !!window.axe))) await page.addScriptTag({ path: axe });
  const results = await page.evaluate(async () => {
    await document.fonts.ready;
    const { violations } = await window.axe.run(document, {
      runOnly: {
        type: 'tag',
        values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'],
      },
      resultTypes: ['violations'],
    });
    return violations.map((v) => [v.id, v.nodes.length, v.nodes.slice(0, 4).map((n) => n.target.join(' '))]);
  });
  console.log(label, JSON.stringify(results));
  if (results.length) failures.push(label);
}
try {
  await visit('/products');
  const categories = await page
    .locator('.catalog-category-index a')
    .evaluateAll((links) => links.map((a) => a.pathname));
  check(categories.length > 0, 'missing categories');
  const routes = ['/', '/products', ...categories, '/book-a-call?product=Paint'];
  for (const width of [1366, 390]) {
    await page.setViewportSize({ width, height: 844 });
    for (const route of routes) {
      await visit(route);
      await checkWidth(width + ' ' + route);
      await scan(width + ' ' + route);
      if (route === '/products') {
        await page.locator('summary').press('Enter');
        check(await page.locator('details').evaluate((el) => el.open), 'keyboard category index');
        await scan(width + ' expanded categories');
      }
    }
  }
  await visit('/');
  // On macOS, WebKit can reserve plain Tab for form fields. Use Option-Tab
  // for full keyboard navigation when that preference is active.
  let nextControl = 'Tab';
  await page.keyboard.press(nextControl);
  if (engine === 'webkit' && process.platform === 'darwin' && (await focused('input'))) {
    await visit('/');
    nextControl = 'Alt+Tab';
    await page.keyboard.press(nextControl);
  }
  check(await focused('.skip-link'), 'skip link must be first');
  await page.keyboard.press('Enter');
  check(await focused('main'), 'skip link target');
  const toggle = page.locator('.menu-toggle');
  await toggle.press('Enter');
  await page.keyboard.press(nextControl);
  check(await focused('.mobile-nav a'), 'tab into menu');
  await scan('open mobile menu');
  await page.keyboard.press('Escape');
  check(
    (await focused('.menu-toggle')) && (await toggle.getAttribute('aria-expanded')) === 'false',
    'close menu and restore focus',
  );
  const search = page.getByRole('button', { name: 'Search materials' });
  await search.press('Enter');
  const field = page.getByRole('searchbox');
  check(await focused('input[type=search]'), 'focus moves to material search');
  await field.fill('Ruf N Rock');
  const result = page.getByRole('dialog').getByRole('link');
  check(await result.getAttribute('href') === '/products/textured-exterior-finishes', 'search by product name');
  await scan('material search');
  await field.fill('no-such-material');
  check(await result.count() === 0, 'unmatched material search');
  await field.clear();
  await page.keyboard.press('Escape');
  check(await focused('.hero-top button'), 'close search and restore focus');
  const project = page.locator('.project-trigger').first();
  await project.press('Space');
  await page.locator('#application-detail-panel:focus').waitFor();
  await page.keyboard.press(nextControl);
  check(await focused('#application-detail-panel a'), 'Tab reaches the active industry link');
  await page.keyboard.press('Escape');
  check(await focused('.project-trigger'), 'Escape restores the industry button');
  await page.keyboard.press('Space');
  await page.locator('#application-detail-panel:focus').waitFor();
  await scan('industry details');
  await page.getByRole('button', { name: 'Close application details' }).press('Enter');
  check(await focused('.project-trigger'), 'return from project details');
  check(
    await page.evaluate(
      () =>
        getComputedStyle(document.documentElement).scrollBehavior === 'auto' &&
        document.getAnimations().length === 0,
    ),
    'reduced motion',
  );
  for (const route of ['/', '/book-a-call']) {
    await visit(route);
    await page.locator('form button[type=submit]').press('Enter');
    await page.locator('input[aria-invalid=true]').first().waitFor();
    await page.locator('input[name=name]:focus').waitFor();
    await page.locator('input[name=name]').fill('Sample Customer');
    check(!(await page.locator('input[name=name]').getAttribute('aria-invalid')), route + ' corrected field');
    check(
      await page
        .locator('input[aria-invalid=true]')
        .evaluateAll((fields) =>
          fields.every((f) => document.getElementById(f.getAttribute('aria-describedby'))?.textContent),
        ),
      route + ' field errors',
    );
    await scan(route + ' invalid fields');
    const form = page.locator('form');
    await form.locator('[name=phone]').fill('+254700000000');
    if (route === '/') {
      await form.locator('[name=email]').fill('test@example.com');
      await form.locator('[name=materials]').fill('Paint');
      await form.locator('[name=location]').fill('Nairobi');
    } else {
      await form.locator('[name=product]').fill('Paint');
      const date = form.locator('[name=date]');
      await date.fill(await date.getAttribute('min'));
    }
    await form.locator('button[type=submit]').press('Enter');
    const link = form.locator('.form-feedback a:focus');
    await link.waitFor();
    const destination = new URL(await link.getAttribute('href'));
    check(
      destination.origin === 'https://wa.me' && destination.searchParams.get('text')?.includes('Paint'),
      route + ' focused link contains the draft',
    );
    check(
      await link.evaluate((a) => !!document.getElementById(a.getAttribute('aria-describedby'))?.textContent),
      route + ' draft instructions',
    );
    await scan(route + ' prepared draft');
    await form.locator('[name=name]').fill('Updated Customer');
    await form.locator('button[type=submit]').waitFor();
    check((await form.locator('.form-feedback').count()) === 0, route + ' old draft cleared');
  }
  for (const route of ['/', '/products', '/products/textured-exterior-finishes', '/book-a-call']) {
    await visit(route);
    await page.setViewportSize({ width: 320, height: 640 });
    await checkWidth('320 ' + route);
    const spacing = await page.addStyleTag({
      content: `* { line-height: 1.5 !important; letter-spacing: .12em !important; word-spacing: .16em !important; }
                p { margin-bottom: 2em !important; }`,
    });
    await checkWidth('320 increased spacing ' + route);
    await page.setViewportSize({ width: 390, height: 844 });
    await checkWidth('390 increased spacing ' + route);
    await spacing.evaluate((style) => style.remove());
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
    await checkWidth('200% text ' + route);
  }
  if (engine === 'chromium') {
    await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' });
    await visit('/');
    await page.keyboard.press(nextControl);
    check(await focused('.skip-link'), 'skip link in forced colors');
    await page.keyboard.press('Enter');
    check(await focused('main'), 'skip target in forced colors');
  }
} finally {
  await browser.close();
}
if (failures.length) {
  console.error(failures);
  process.exitCode = 1;
}
