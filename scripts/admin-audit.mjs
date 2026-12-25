import { chromium } from 'playwright';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawn, execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';

// Use a dedicated local store. Never run these mutations against the user's catalog.
const temp = mkdtempSync(join(tmpdir(), 'ijenge-audit-'));
const directory = join(temp, '.ijenge');
execFileSync(process.execPath, [resolve('scripts/create-owner.mjs'), '--local'], { cwd: temp });
const [email, password] = readFileSync(join(directory, 'local-owner.txt'), 'utf8').trim().split('\n');
const port = 3210 + Math.floor(Math.random() * 8000);
const base = 'http://127.0.0.1:' + port;
const server = spawn(
  process.execPath,
  ['node_modules/next/dist/bin/next', 'start', '-H', '127.0.0.1', '-p', String(port)],
  {
    env: {
      ...process.env,
      IJENGE_LOCAL: '1',
      IJENGE_TEST_DIR: directory,
      VERCEL: '',
      SUPABASE_URL: '',
      SUPABASE_SECRET_KEY: '',
      SUPABASE_SERVICE_ROLE_KEY: '',
    },
    stdio: 'inherit',
  },
);
let b;
try {
  for (let i = 0; i < 80; i++) {
    if (server.exitCode !== null) throw new Error('Test server exited');
    const res = await fetch(base + '/admin').catch(() => null);
    if (res?.ok && (await res.text()).includes('Local workspace')) break;
    if (i === 79) throw new Error('Test server unavailable');
    await new Promise((done) => setTimeout(done, 250));
  }
  b = await chromium.launch({
    executablePath:
      process.env.CHROME_PATH ||
      (process.platform === 'darwin' ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : undefined),
  });
  const ownerBrowser = await b.newContext({ reducedMotion: 'reduce' });
  const p = await ownerBrowser.newPage();
  p.setDefaultTimeout(7000);
  p.on('pageerror', (e) => console.log('Page', e.message.slice(0, 300)));
  p.on('dialog', (d) => d.accept());
  p.on('response', async (r) => {
    if (r.status() >= 400 && r.url().includes('api/'))
      console.log(r.url(), r.status(), (await r.text()).slice(0, 200));
  });
  const btn = (name) => p.getByRole('button', { name, exact: true });
  const click = async (name) => btn(name).first().click();
  const fill = async (name, value) =>
    p
      .locator('input[name="' + name + '"],textarea[name="' + name + '"]')
      .first()
      .fill(value);
  async function post(ctx, action, object = {}) {
    return ctx.post(base + '/api/admin', { data: { action, ...object }, headers: { Origin: base } });
  }
  await p.goto(base + '/admin');
  await p.evaluate(() => document.fonts.ready);
  await fill('email', email);
  await fill('password', password);
  await click('Open dashboard');
  await btn('Overview').waitFor();

  await click('Products');
  await click('Add product');
  await p.locator('dialog [name=name]').fill('Test plaster');
  await p.locator('input[type=file]').first().setInputFiles('public/ijenge-mark.png');
  await p.locator('select[name=category]').selectOption('wall-preparation');
  await fill('price', '650');
  await p.locator('[name=availability]').selectOption('In stock');
  await p.locator('dialog [name=description]').fill('Demo finish');
  await click('Save draft');
  await btn('Publish').waitFor();
  console.log('Draft saved');
  const guest = await b.newContext();
  assert.equal((await post(guest.request, 'report', { month: '2024-02' })).status(), 401);
  assert.equal((await post(guest.request, 'publish')).status(), 401);
  assert.equal((await post(p.request, 'publish', { revision: -1 })).status(), 409);
  assert.equal((await guest.request.get(base + '/admin/preview', { maxRedirects: 0 })).status(), 307);
  const preview = await (await p.request.get(base + '/admin/preview')).text();
  assert(preview.includes('Test plaster'));
  const file = preview.match(/\/media\/[a-f0-9-]+\.webp/)?.[0];
  assert(file);
  assert.equal((await guest.request.get(base + file)).status(), 404);
  assert.equal((await p.request.get(base + file)).status(), 200);
  assert(!(await (await guest.request.get(base + '/products')).text()).includes('Test plaster'));
  await click('Publish');
  await btn('Publish').waitFor({ state: 'hidden' });
  console.log('Published');
  for (const path of ['/', '/products', '/products/wall-preparation']) {
    const html = await (await guest.request.get(base + path)).text();
    assert(html.includes('Test plaster') && html.includes('KES 650'), path);
  }
  assert.equal((await guest.request.get(base + file)).status(), 200);
  await p.setViewportSize({ width: 390, height: 844 });
  await click('Edit Test plaster');
  await p.locator('dialog [name=name]').fill('Modified plaster');
  await click('Save draft');
  await btn('Publish').waitFor();
  await click('Publish');
  await btn('Publish').waitFor({ state: 'hidden' });
  await click('Remove Modified plaster');
  await btn('Publish').waitFor();
  await click('Publish');
  await btn('Publish').waitFor({ state: 'hidden' });
  assert(!(await (await guest.request.get(base + '/')).text()).includes('Modified plaster'));
  console.log('Mobile edit and removal passed');
  const member = { email: randomUUID() + '@example.com', password: randomUUID(), role: 'sales' };
  const resp = await post(p.request, 'staff', member);
  assert.equal(resp.status(), 200);
  const id = (await resp.json()).members.find((x) => x.email === member.email).id;
  assert.equal((await post(guest.request, 'login', member)).status(), 200);
  assert.equal((await post(guest.request, 'report', { month: '2024-02' })).status(), 403);
  assert.equal((await post(guest.request, 'publish')).status(), 403);
  assert.equal((await post(guest.request, 'staff', member)).status(), 403);
  assert.equal((await post(p.request, 'role', { id, role: 'editor' })).status(), 200);
  assert.equal((await post(guest.request, 'enquiry')).status(), 403);
  assert.equal((await post(p.request, 'role', { id, role: 'revoked' })).status(), 200);
  assert.equal((await post(guest.request, 'publish')).status(), 401);
  console.log('Role checks passed');
  const editor = await b.newPage({ viewport: { width: 320, height: 650 }, reducedMotion: 'reduce' });
  editor.setDefaultTimeout(7000);
  const candidate = { email: randomUUID() + '@example.com', password: randomUUID() };
  assert.equal((await post(editor.request, 'invite', candidate)).status(), 401);
  const expired = await (await post(p.request, 'invite', candidate)).json();
  const path = join(directory, 'invitations.json');
  const pending = JSON.parse(readFileSync(path, 'utf8'));
  assert(!JSON.stringify(pending).includes(expired.code));
  pending[0].expires_at = new Date(0).toISOString();
  writeFileSync(path, JSON.stringify(pending));
  assert.equal((await post(editor.request, 'signup', { ...candidate, code: expired.code })).status(), 400);
  const cancelled = await (await post(p.request, 'invite', candidate)).json();
  await post(p.request, 'cancelInvite', { id: cancelled.invitations[0].id });
  assert.equal((await post(editor.request, 'signup', { ...candidate, code: cancelled.code })).status(), 400);
  await click('Staff');
  await click('Invite editor');
  await fill('email', candidate.email);
  await click('Generate code');
  const code = await p.locator('main code').innerText();
  assert.match(code, /^[a-f0-9]{32}$/);
  // A signup form left open before owner sign-in cannot consume the invitation or replace the owner.
  assert.equal((await post(p.request, 'signup', { ...candidate, code })).status(), 409);
  assert.equal((await post(editor.request, 'signup', { ...candidate, code, email: 'other@example.com' })).status(), 400);
  assert.equal((await post(editor.request, 'signup', { ...candidate, code, role: 'owner' })).status(), 400);
  await editor.goto(base + '/admin');
  await editor.getByRole('button', { name: 'Create account' }).click();
  assert(await editor.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  for (const [key, val] of Object.entries({ ...candidate, code, confirm: candidate.password })) {
    await editor.locator('[name=' + key + ']').fill(val);
  }
  await editor.getByRole('button', { name: 'Create account' }).click();
  await editor.getByRole('button', { name: 'Products', exact: true }).waitFor();
  assert.equal(await editor.getByRole('button', { name: 'Staff' }).count(), 0);
  assert.equal(await editor.getByRole('button', { name: 'Reports' }).count(), 0);
  await editor.goto(base + '/admin?tab=reports');
  await editor.waitForURL(base + '/owner?tab=reports');
  await editor.getByRole('heading', { name: 'Owner sign in' }).waitFor();
  assert.equal(await editor.getByRole('button', { name: 'Create account' }).count(), 0);
  await editor.locator('[name=email]').fill(candidate.email);
  await editor.locator('[name=password]').fill(candidate.password);
  await editor.getByRole('button', { name: 'Switch to owner' }).click();
  await editor.locator('form [role=alert]').filter({ hasText: 'Use your owner login' }).waitFor();
  assert.equal(await editor.getByRole('button', { name: 'Reports' }).count(), 0);
  assert.equal(await editor.getByLabel('Report month').count(), 0);
  assert.equal((await post(editor.request, 'report', { month: '2024-02' })).status(), 403);
  assert.equal((await post(editor.request, 'invite', candidate)).status(), 403);
  assert.equal((await post(editor.request, 'enquiry')).status(), 403);
  assert.equal((await post(guest.request, 'signup', { ...candidate, code })).status(), 400);
  await editor.getByRole('link', { name: 'Back to staff dashboard' }).click();
  await editor.getByRole('button', { name: 'Sign out' }).click();
  await editor.getByRole('button', { name: 'Open dashboard' }).waitFor();
  assert.equal((await post(editor.request, 'login', candidate)).status(), 200);
  await editor.close();
  console.log('Editor signup, permissions, invitation expiry, cancellation and replay checks passed');
  const visitor = await guest.newPage();
  await visitor.goto(base + '/book-a-call');
  await visitor.locator('[name=date][min]:not([min=""])').waitFor();
  for (const [name, val] of Object.entries({
    name: 'Local Test',
    phone: '0700000000',
    product: 'Test supplies',
    date: '2035-05-01',
  }))
    await visitor.locator('input[name=' + name + ']').fill(val);
  await visitor.locator('form button[type=submit]').click();
  await visitor.getByRole('button', { name: /Submit directly/ }).click();
  await visitor.getByText(/IJENGE received/).waitFor();
  await p.reload();
  await click('Enquiries');
  await p.getByRole('heading', { name: 'Local Test' }).first().waitFor();
  console.log('Direct submissions passed');

  await Promise.all([
    p.waitForResponse((r) => r.url().endsWith('/api/admin') && r.ok()),
    p.locator('select[aria-label="Status for Local Test"]').first().selectOption('Closed'),
  ]);
  await p.reload();
  await click('Enquiries');
  assert.equal(await p.locator('select[aria-label="Status for Local Test"]').first().inputValue(), 'Closed');
  await click('Categories');
  await click('Add category');
  await p.locator('dialog [name=name]').fill('New range');
  await p.locator('dialog [name=description]').fill('A new category');
  await p.locator('input[type=file]').first().setInputFiles('public/ijenge-mark.png');
  await click('Save draft');
  await btn('Publish').waitFor();
  await click('Website');
  await click('Edit homepage');
  await p.locator('[name=summary]').fill('Updated homepage for testing');
  await click('Save draft');
  await p.locator('dialog').waitFor({ state: 'hidden' });
  await click('Publish');
  await btn('Publish').waitFor({ state: 'hidden' });
  assert((await (await guest.request.get(base + '/')).text()).includes('Updated homepage for testing'));
  assert((await (await guest.request.get(base + '/products/new-range')).text()).includes('A new category'));
  console.log('Category, homepage and enquiry status checks passed');

  const activity = [
    { day: '2024-01-31', item: 'pages', views: 10 },
    { day: '2024-02-01', item: 'pages', views: 8 },
    { day: '2024-02-29', item: 'pages', views: 7 },
    { day: '2024-02-29', item: 'limit:private', views: 10000 },
    { day: '2024-02-27', item: 'product:skimful-wall-skim-filler', views: 12 },
    { day: '2024-02-22', item: 'product:unlisted', views: 4 },
  ];
  writeFileSync(join(directory, 'counts.json'), JSON.stringify(activity));
  const requests = [
    ['2024-01-31T20:59:59Z', 'quote', 'Closed'],
    ['2024-01-31T21:00:00Z', 'call', 'New'],
    ['2024-02-29T20:59:59Z', 'quote', 'In progress'],
    ['2024-02-29T21:00:00Z', 'call', 'New'],
  ].map(([created_at, kind, status]) => ({ created_at, kind, status, fields: { name: 'Private customer' } }));
  writeFileSync(join(directory, 'inbox.json'), JSON.stringify(requests));
  assert.equal((await post(p.request, 'report', { month: '2024-13' })).status(), 400);
  assert.equal((await post(p.request, 'report', { month: '9999-12' })).status(), 400);
  const { report } = await (await post(p.request, 'report', { month: '2024-02' })).json();
  assert.equal(report.daily.length, 29);
  assert.equal(report.daily[0].calls, 1);
  assert.equal(report.daily[28].quotes, 1);
  assert.equal(report.priorDays, 31);
  assert.deepEqual(report.totals, { pages: 15, previews: 16, quotes: 1, calls: 1 });
  assert.deepEqual(report.statuses, { New: 1, 'In progress': 1, Closed: 0 });
  assert.deepEqual(report.prior, { pages: 10, previews: 0, quotes: 1, calls: 0 });
  assert(!JSON.stringify(report).includes('Private customer'));
  const january = await (await post(p.request, 'report', { month: '2024-01' })).json();
  assert.equal(january.report.previous, '2023-12');
  const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Africa/Nairobi' }).format(new Date());
  const current = await (await post(p.request, 'report', { month: today.slice(0, 7) })).json();
  assert.equal(current.report.daily.at(-1).date, today);
  assert(current.report.priorDays <= current.report.daily.length);
  await click('Reports');
  const month = p.getByLabel('Report month');
  await btn('Download CSV').waitFor();
  await month.fill('2024-02');
  await click('Generate report');
  await p.getByRole('heading', { name: 'February 2024' }).waitFor();
  await p.getByLabel('Daily activity metric').selectOption('previews');
  await p.locator('summary').click();
  assert.equal(await p.locator('tbody tr').count(), 29);
  await p.setViewportSize({ width: 320, height: 650 });
  assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  assert(await p.locator('article [aria-hidden=true] span').evaluateAll(labels =>
    labels.length > 0 && labels.every(label => label.offsetHeight < 24)));
  const [fileDownload] = await Promise.all([p.waitForEvent('download'), click('Download CSV')]);
  assert.equal(fileDownload.suggestedFilename(), 'IJENGE-performance-2024-02.csv');
  const csv = readFileSync(await fileDownload.path(), 'utf8');
  assert(csv.includes('"2024-02-29","7","0","1","0"') && csv.includes('Skimful Wall Skim Filler'));
  assert(!csv.includes('Private customer') && !csv.includes('limit:'));
  await p.emulateMedia({ media: 'print' });
  assert(!(await p.locator('aside').isVisible()));
  assert(await p.getByRole('heading', { name: 'February 2024' }).isVisible());
  await p.emulateMedia({ media: 'screen' });
  console.log('Monthly report, permissions, Nairobi boundaries, CSV and print checks passed');

  await click('Sign out');
  await btn('Open dashboard').waitFor();
  const second = await ownerBrowser.newPage();
  second.setDefaultTimeout(7000);
  await second.goto(base + '/admin');
  await p.goto(base + '/admin?tab=reports');
  await fill('email', email);
  await fill('password', password);
  await click('Open dashboard');
  await btn('Download CSV').waitFor();
  await second.locator('[name=email]').fill(candidate.email);
  await second.locator('[name=password]').fill(candidate.password);
  await second.getByRole('button', { name: 'Open dashboard' }).click();
  await second.getByText(/already signed in/).waitFor();
  await month.fill('2024-02');
  await click('Generate report');
  await p.getByRole('heading', { name: 'February 2024' }).waitFor();
  await second.reload();
  await second.getByRole('button', { name: 'Sign out' }).click();
  await btn('Open dashboard').waitFor();
  assert.equal(await btn('Download CSV').count(), 0);
  await second.close();
  console.log('Direct owner reports, stale login protection and cross-tab sign-out passed');
  await p.goto(base + '/admin');
  await fill('email', candidate.email);
  await fill('password', candidate.password);
  await click('Open dashboard');
  await btn('Overview').waitFor();
  await p.locator('aside').getByRole('link', { name: 'Owner sign in' }).click();
  await p.waitForURL(base + '/owner');
  await fill('email', email);
  await fill('password', password);
  await click('Switch to owner');
  await btn('Staff').waitFor();
  await p.reload();
  await btn('Reports').waitFor();
  await click('Reports');
  await btn('Download CSV').waitFor();
  await p.waitForURL(base + '/owner?tab=reports');
  console.log('Owner-only sign-in, explicit editor switch and owner bookmark passed');
} finally {
  await b?.close();
  if (server.exitCode === null) {
    server.kill();
    await once(server, 'exit');
  }
  rmSync(temp, { recursive: true, force: true });
}
