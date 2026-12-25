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
  const p = await b.newPage({ reducedMotion: 'reduce' });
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
  assert.equal((await post(editor.request, 'invite', candidate)).status(), 403);
  assert.equal((await post(editor.request, 'enquiry')).status(), 403);
  assert.equal((await post(guest.request, 'signup', { ...candidate, code })).status(), 400);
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
} finally {
  await b?.close();
  if (server.exitCode === null) {
    server.kill();
    await once(server, 'exit');
  }
  rmSync(temp, { recursive: true, force: true });
}
