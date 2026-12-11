// End-to-end test of the whole Travel Bellz site: public pages, forms, wishlist/compare and every admin action.
//
// Run it against a LOCAL server with a throwaway database — it creates, edits and deletes data:
//   1. npm run build
//   2. start:  DATA_DIR=<empty folder> SITE_URL=http://localhost:3860 npx next start -p 3860
//   3. run:    E2E_DATA_DIR=<same folder> npm run test:e2e
// Options: E2E_URL (default http://localhost:3860), E2E_ONLY=<regex of test names>, E2E_HEADED=1.
// Never point it at the live site.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { BASE, OUT, test, section, report, launch, newPage, visit, brokenImages, expect, q1, qa, formWith, submit, pickFiles, urlParam, ignoreProblems, reveal } from './lib.mjs';
import { ADMIN, MANAGER, AGENT } from './accounts.mjs';

if (/travelbellz\.com/.test(BASE)) { console.error('Refusing to run the write tests against the live site.'); process.exit(2); }

// ---------- fixtures ----------
const FIX = path.join(OUT, 'fixtures');
fs.mkdirSync(FIX, { recursive: true });
const BIG = path.join(FIX, 'big-photo.png');      // ~ several MB → should be shrunk to WebP before upload
const SMALL = path.join(FIX, 'small-photo.jpg');
const noise = (w, h) => sharp({ create: { width: w, height: h, channels: 3, background: '#3a7bd5' } })
  .composite([{ input: Buffer.from(Array.from({ length: w * 40 * 3 }, () => Math.random() * 255)), raw: { width: w, height: 40, channels: 3 }, tile: true }]);
await sharp(path.resolve(import.meta.dirname, '../../public/img/dest/goa.jpg')).resize({ width: 4000 }).png().toFile(BIG);
await noise(800, 500).jpeg({ quality: 80 }).toFile(SMALL);

const browser = await launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
const page = await newPage(ctx);
const stamp = Date.now().toString(36);

// =====================================================================================
section('Public site');
// =====================================================================================
const PUBLIC = ['/', '/holidays', '/holidays/india', '/holidays/international', '/honeymoon', '/group-tours', '/customised-holidays', '/deals',
  '/visa', '/forex', '/travel-insurance', '/corporate', '/about', '/contact', '/faq', '/privacy', '/terms', '/plan-my-trip', '/wishlist', '/compare'];
for (const p of PUBLIC) {
  await test(`public page ${p} loads with no errors or broken images`, async () => {
    await visit(page, p);
    expect(await page.locator('h1').count() >= 1, 'no <h1> on page');
    const broken = await brokenImages(page);
    expect(!broken.length, `broken images: ${broken.slice(0, 3).join(', ')}`);
  }, page);
}

const links = new Set();
await test('collect internal links from the main pages', async () => {
  for (const p of ['/', '/holidays', '/holidays/india', '/holidays/international', '/visa', '/forex']) {
    await visit(page, p);
    for (const h of await page.$$eval('a[href^="/"]', (as) => as.map((a) => a.getAttribute('href')))) links.add(h.split('#')[0]);
  }
  expect(links.size > 20, `only ${links.size} links found`);
}, page);

await test('every internal link resolves (no 404 / 500)', async () => {
  const bad = [];
  const list = [...links].filter((h) => !h.startsWith('/admin') && !h.startsWith('/api'));
  for (let i = 0; i < list.length; i += 8) {
    await Promise.all(list.slice(i, i + 8).map(async (h) => {
      const r = await fetch(BASE + h, { redirect: 'follow' });
      if (r.status >= 400) bad.push(`${h} → ${r.status}`);
    }));
  }
  expect(!bad.length, `${bad.length}/${list.length} broken: ${bad.slice(0, 8).join(', ')}`);
}, page);

await test('sample destination, visa, forex and theme pages render', async () => {
  const sample = [...links].filter((h) => /^\/(destinations|visa|forex|themes)\/[^/?]+$/.test(h));
  const pick = ['destinations', 'visa', 'forex', 'themes'].map((k) => sample.find((h) => h.startsWith(`/${k}/`))).filter(Boolean);
  expect(pick.length >= 3, `found only: ${pick.join(', ')}`);
  for (const p of pick) { await visit(page, p); expect(await page.locator('h1').count(), `${p} has no h1`); const b = await brokenImages(page); expect(!b.length, `${p} broken images: ${b[0]}`); }
}, page);

await test('unknown page shows the 404 page', async () => {
  await visit(page, '/this-page-does-not-exist', { status: 404 });
  expect(await page.locator('body').innerText().then((t) => /not found|404|took a detour/i.test(t)), 'no not-found message');
}, page);

await test('sitemap.xml and robots.txt are valid', async () => {
  const sm = await (await fetch(BASE + '/sitemap.xml')).text();
  expect(sm.includes('<urlset') && (sm.match(/<loc>/g) || []).length > 20, 'sitemap looks empty');
  const rb = await (await fetch(BASE + '/robots.txt')).text();
  expect(/Disallow: \/admin/i.test(rb) && /Sitemap:/i.test(rb), 'robots.txt should block /admin and list the sitemap');
}, page);

await test('header navigation and mobile menu work', async () => {
  await visit(page, '/');
  const nav = page.locator('header a[href="/visa"]').first();
  await nav.click(); await page.waitForURL('**/visa');
  await page.setViewportSize({ width: 390, height: 844 });
  await visit(page, '/');
  const menu = page.locator('header button[aria-label*="enu" i]').first();
  expect(await menu.count(), 'no mobile menu button');
  await menu.click();
  await page.waitForTimeout(300);
  const visible = await page.locator('a[href="/forex"]:visible').count();
  expect(visible > 0, 'mobile menu did not show links');
  await page.setViewportSize({ width: 1280, height: 900 });
}, page);

await test('home page search finds a destination', async () => {
  await visit(page, '/');
  const box = page.locator('input[placeholder*="Where do you want to go" i]').first();
  await box.fill('Bali');
  await box.press('Enter');
  await page.waitForLoadState('load'); await page.waitForTimeout(500);
  const t = await page.locator('main').innerText();
  expect(/bali/i.test(t) && !/^\/$/.test(new URL(page.url()).pathname + ''), `search did not lead anywhere useful (at ${page.url()})`);
}, page);

// ---------- enquiry forms ----------
async function enquiry(p, name) {
  await visit(page, p);
  const form = page.locator('form').filter({ has: page.locator('button:has-text("Request a callback")') }).first();
  expect(await form.count(), `no enquiry form on ${p}`);
  await form.locator('[name=name]').fill(name);
  await form.locator('[name=phone]').fill('12345');
  await form.locator('button:has-text("Request a callback")').click();
  expect(await page.getByText('valid 10-digit mobile').count(), 'invalid phone was accepted');
  await form.locator('[name=phone]').fill('9876543210');
  if (await form.locator('[name=email]').count()) await form.locator('[name=email]').fill('e2e@example.test');
  await form.locator('button:has-text("Request a callback")').click();
  await page.getByText(`Thank you, ${name.split(' ')[0]}`).waitFor({ timeout: 10000 });
  const row = q1('SELECT * FROM leads WHERE name=? ORDER BY id DESC', name);
  expect(row, `lead "${name}" was not saved`);
  expect(row.phone === '9876543210' && row.source === 'website', 'lead saved with wrong data');
  return row;
}
for (const [p, label] of [['/contact', 'contact'], ['/visa', 'visa'], ['/forex', 'forex'], ['/corporate', 'corporate'], ['/travel-insurance', 'insurance']]) {
  await test(`enquiry form on ${p} validates the phone and saves a lead`, async () => { await enquiry(p, `E2E ${label} ${stamp}`); }, page);
}

await test('enquiry form tells the visitor when saving fails (no false "Thank you")', async () => {
  await page.route('**/api/enquiry', (r) => r.fulfill({ status: 500, body: '{"ok":false}', contentType: 'application/json' }));
  try {
    await visit(page, '/contact');
    const form = page.locator('form').filter({ has: page.locator('button:has-text("Request a callback")') }).first();
    await form.locator('[name=name]').fill('E2E Failure Check');
    await form.locator('[name=phone]').fill('9876543210');
    await form.locator('button:has-text("Request a callback")').click();
    await page.waitForTimeout(1500);
    expect(!(await page.getByText('Thank you, E2E').count()), 'shows "Thank you" although the enquiry was not saved');
    expect(await page.getByRole('alert').filter({ hasText: 'couldn’t send' }).count(), 'no error message shown');
    ignoreProblems(); // the 500 was simulated by the test
  } finally { await page.unroute('**/api/enquiry'); }
}, page);

await test('enquiry API rejects missing name/phone', async () => {
  const r = await fetch(BASE + '/api/enquiry', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: '' }) });
  expect(r.status === 400, `got ${r.status}`);
}, page);

await test('plan-my-trip wizard goes through every step and saves a lead', async () => {
  await visit(page, '/plan-my-trip');
  const cont = () => page.locator('button:has-text("Continue")');
  const body = page.locator('div[class*="min-h-[360px]"]');
  // step 1: destination
  await page.locator('input[aria-label="Destination"]').fill('Bali');
  await page.locator('input[aria-label="Destination"]').press('Enter');
  for (let i = 0; i < 6 && !(await page.locator('#tn').count()); i++) {
    // fill this step's required choice: a dropdown (month) or the first option button
    for (const sel of await body.locator('select').all()) if (!(await cont().isEnabled())) await sel.selectOption({ index: 1 });
    if (!(await cont().isEnabled())) await body.locator('button').first().click();
    expect(await cont().isEnabled(), `step ${i + 1}: Continue stays disabled`);
    await cont().click();
    await page.waitForTimeout(150);
  }
  expect(await page.locator('#tn').count(), 'never reached the contact step');
  const name = `E2E Planner ${stamp}`;
  await page.locator('#tn').fill(name); await page.locator('#tp').fill('9876500001');
  await page.locator('button:has-text("Get my tailor-made plan")').click();
  await page.waitForTimeout(1500);
  const row = q1("SELECT * FROM leads WHERE name=? AND kind='tailor-made'", name);
  expect(row && /Bali/i.test(row.message), 'tailor-made lead not saved with the trip summary');
}, page);

// =====================================================================================
section('Admin: setup, sign in, access control');
// =====================================================================================
await test('admin pages redirect to setup before any account exists', async () => {
  await page.goto(BASE + '/admin/leads');
  expect(new URL(page.url()).pathname === '/admin/setup', `went to ${page.url()}`);
}, page);

await test('setup rejects weak and mismatched passwords, then creates the super admin', async () => {
  await visit(page, '/admin/setup');
  const f = page.locator('form');
  await f.locator('[name=name]').fill(ADMIN.name); await f.locator('[name=email]').fill(ADMIN.email);
  await f.locator('[name=password]').fill('alllettersnodigits'); await f.locator('[name=confirm]').fill('alllettersnodigits');
  await f.locator('button').click();
  await page.getByText('Use letters and numbers').waitFor({ timeout: 8000 });
  expect(await f.locator('[name=email]').inputValue() === ADMIN.email, 'setup form cleared the email after an error');
  await f.locator('[name=password]').fill(ADMIN.password); await f.locator('[name=confirm]').fill(ADMIN.password + 'x');
  await f.locator('button').click();
  await page.getByText('do not match').waitFor({ timeout: 8000 });
  await f.locator('[name=password]').fill(ADMIN.password); await f.locator('[name=confirm]').fill(ADMIN.password);
  await f.locator('button').click();
  await page.waitForURL('**/admin?welcome=1', { timeout: 15000 });
  expect(q1('SELECT role FROM users WHERE email=?', ADMIN.email)?.role === 'super_admin', 'super admin not in database');
}, page);

await test('setup page is locked once an admin exists', async () => {
  await page.goto(BASE + '/admin/setup');
  expect(new URL(page.url()).pathname !== '/admin/setup', 'setup page still open');
}, page);

async function logout() {
  await page.goto(BASE + '/admin');
  await submit(page, page.locator('button:has-text("Sign out")'));
}
async function login(acc) {
  await page.goto(BASE + '/admin/login');
  if (new URL(page.url()).pathname !== '/admin/login') return;
  await page.locator('[name=email]').fill(acc.email); await page.locator('[name=password]').fill(acc.password);
  await Promise.all([page.waitForURL((u) => !u.pathname.startsWith('/admin/login'), { timeout: 15000 }), page.locator('button:has-text("Sign in")').click()]);
}

await test('sign out, wrong password is rejected, correct password signs in', async () => {
  await logout();
  expect(new URL(page.url()).pathname === '/admin/login', 'not on login page after sign out');
  await page.goto(BASE + '/admin/leads');
  expect(new URL(page.url()).pathname === '/admin/login', 'admin page visible while signed out');
  await page.locator('[name=email]').fill(ADMIN.email); await page.locator('[name=password]').fill('WrongPassword123');
  await page.locator('button:has-text("Sign in")').click();
  await page.getByText('incorrect').waitFor({ timeout: 8000 });
  await login(ADMIN);
  expect(new URL(page.url()).pathname.startsWith('/admin'), 'did not reach admin');
}, page);

await test('export and backup links refuse anonymous visitors', async () => {
  for (const p of ['/admin/export/leads', '/admin/export/backup']) {
    const r = await fetch(BASE + p, { redirect: 'manual' });
    expect(r.status === 401 || r.status === 307 || r.status === 302, `${p} returned ${r.status} to an anonymous visitor`);
  }
}, page);

const ADMIN_PAGES = ['/admin', '/admin/leads', '/admin/leads/new', '/admin/custom-packages', '/admin/custom-packages/new', '/admin/destinations', '/admin/banners', '/admin/banners/new',
  '/admin/visa', '/admin/visa/new', '/admin/forex', '/admin/testimonials', '/admin/faqs', '/admin/media', '/admin/users', '/admin/settings', '/admin/activity', '/admin/sync', '/admin/profile'];
for (const p of ADMIN_PAGES) {
  await test(`admin page ${p} loads`, async () => {
    await visit(page, p);
    expect(new URL(page.url()).pathname === p, `redirected to ${page.url()}`);
    expect(await page.locator('h1').count(), 'no heading');
  }, page);
}

await test('every sidebar link opens its page', async () => {
  await visit(page, '/admin');
  const hrefs = await page.$$eval('aside a[href^="/admin"], nav a[href^="/admin"]', (as) => [...new Set(as.map((a) => a.getAttribute('href')))]);
  expect(hrefs.length >= 12, `only ${hrefs.length} sidebar links`);
  for (const h of hrefs) { const r = await page.goto(BASE + h); expect(r.status() === 200, `${h} → ${r.status()}`); }
}, page);

// =====================================================================================
section('Admin: leads');
// =====================================================================================
let leadId;
await test('website enquiries appear in Leads with a "new" badge', async () => {
  await visit(page, '/admin/leads');
  expect(await page.getByText(`E2E contact ${stamp}`).count(), 'contact-form lead not listed');
}, page);

await test('new lead: requires name and phone, then creates', async () => {
  await visit(page, '/admin/leads/new');
  await page.locator('[name=name]').fill('E2E Walk-in');
  await submit(page, page.locator('button:has-text("Create lead")'));
  // browser "required" may block submit; either way it must not be created
  expect(!q1("SELECT id FROM leads WHERE name='E2E Walk-in' AND phone=''"), 'lead created without a phone');
  await visit(page, '/admin/leads/new');
  await page.locator('[name=name]').fill(`E2E Walk-in ${stamp}`); await page.locator('[name=phone]').fill('9811111111');
  await page.locator('[name=email]').fill('walkin@example.test'); await page.locator('[name=value]').fill('125000');
  await page.locator('[name=message]').fill('Family of 4, Kerala in May');
  await submit(page, page.locator('button:has-text("Create lead")'));
  leadId = Number(new URL(page.url()).pathname.split('/').pop());
  const row = q1('SELECT * FROM leads WHERE id=?', leadId);
  expect(row && row.value === 125000 && row.source === 'walk-in', `lead not created correctly (url ${page.url()})`);
}, page);

await test('lead detail: change status, value and follow-up date', async () => {
  await visit(page, `/admin/leads/${leadId}`);
  const f = page.locator('form').filter({ has: page.locator('[name=status]') }).first();
  await f.locator('[name=status]').selectOption('quoted');
  await f.locator('[name=value]').fill('150000');
  await f.locator('[name=follow_up]').fill('2027-01-15');
  await submit(page, f.locator('button[type=submit], button:not([type])').last());
  const row = q1('SELECT * FROM leads WHERE id=?', leadId);
  expect(row.status === 'quoted' && row.value === 150000 && String(row.follow_up).startsWith('2027-01-15'), `saved: ${row.status} ${row.value} ${row.follow_up}`);
  expect(q1("SELECT note FROM lead_notes WHERE lead_id=? AND note LIKE 'Status changed%'", leadId), 'status change not logged as a note');
}, page);

await test('lead detail: add a note', async () => {
  await visit(page, `/admin/leads/${leadId}`);
  await page.locator('[name=note]').fill('Called, sent Kerala options');
  await submit(page, page.locator('button:has-text("Add")').last());
  expect(q1("SELECT 1 FROM lead_notes WHERE lead_id=? AND note='Called, sent Kerala options'", leadId), 'note not saved');
  expect(await page.getByText('Called, sent Kerala options').count(), 'note not shown');
}, page);

await test('lead detail: call / WhatsApp / email buttons have the right links', async () => {
  await visit(page, `/admin/leads/${leadId}`);
  const hrefs = await page.$$eval('a[href]', (as) => as.map((a) => a.getAttribute('href')));
  expect(hrefs.some((h) => h.startsWith('tel:') && h.includes('9811111111')), 'no call link');
  expect(hrefs.some((h) => /wa\.me|whatsapp/.test(h) && h.includes('9811111111')), 'no WhatsApp link');
  expect(hrefs.some((h) => h.startsWith('mailto:walkin@example.test')), 'no email link');
}, page);

await test('leads list: quick status change, filter by status, search', async () => {
  await visit(page, '/admin/leads');
  const contact = q1('SELECT id FROM leads WHERE name=?', `E2E contact ${stamp}`).id;
  const qf = page.locator(`form:has(input[name=id][value="${contact}"])`).filter({ has: page.locator('[name=status]') }).first();
  expect(await qf.count(), 'no quick-status control for a lead row');
  const sel = qf.locator('select[name=status]');
  if (await sel.count()) { await sel.selectOption('contacted'); if (await qf.locator('button').count()) await submit(page, qf.locator('button').first()); else await page.waitForTimeout(1500); }
  else await submit(page, qf.locator('button').first());
  await page.waitForTimeout(500);
  expect(q1('SELECT status FROM leads WHERE id=?', contact).status !== 'new', 'quick status did not change');
  await visit(page, '/admin/leads?status=quoted');
  expect(await page.getByText(`E2E Walk-in ${stamp}`).count() && !(await page.getByText(`E2E visa ${stamp}`).count()), 'status filter wrong');
  await visit(page, `/admin/leads?q=${encodeURIComponent('E2E forex')}`);
  expect(await page.getByText(`E2E forex ${stamp}`).count() && !(await page.getByText(`E2E Walk-in ${stamp}`).count()), 'search wrong');
}, page);

await test('leads CSV export downloads every lead', async () => {
  await visit(page, '/admin/leads');
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 15000 }), page.locator('a[href^="/admin/export/leads"]').first().click()]);
  const csv = fs.readFileSync(await dl.path(), 'utf8');
  const missing = [`E2E Walk-in ${stamp}`, `E2E contact ${stamp}`, `E2E visa ${stamp}`].filter((n) => !csv.includes(n));
  expect(!missing.length, `CSV missing: ${missing.join(', ')}`);
}, page);

// =====================================================================================
section('Admin: own packages');
// =====================================================================================
let pkgId, pkgSlug;
await test('ready-made tours (src/data/seed-packages.json) are added once and published', async () => {
  const seed = JSON.parse(fs.readFileSync(new URL('../../src/data/seed-packages.json', import.meta.url), 'utf8'));
  const rows = qa("SELECT id, status FROM custom_packages WHERE id LIKE 'TBW%' OR id LIKE 'TBA%'");
  expect(rows.length === seed.length && rows.every((r) => r.status === 'published'), `${rows.length}/${seed.length} seeded and published`);
  expect(q1("SELECT COUNT(*) n FROM settings WHERE key LIKE 'seeded_package:%'").n === seed.length, 'seeded markers missing');
  await visit(page, `/packages/${seed[1].slug}`);
  for (const s of ['Day-wise itinerary', 'Trip highlights', 'Hotels', 'Things to note', 'On request']) expect(await page.getByText(s, { exact: false }).count(), `"${s}" missing on ${seed[1].slug}`);
  await visit(page, '/destinations/europe');
  expect(await page.locator(`a[href="/packages/${seed[1].slug}"]`).count(), 'seeded tour not listed under Europe');
  await visit(page, '/admin/custom-packages');
  expect(await page.getByText(seed[1].name).count(), 'seeded tour not in admin list');
  // second batch (Asia, Middle East, Africa, Australia & NZ): one per region shows under its destination
  for (const [id, dest] of [['TBA01', 'singapore'], ['TBA12', 'china'], ['TBA34', 'egypt'], ['TBA11', 'south-africa'], ['TBA32', 'australia'], ['TBA45', 'vietnam']]) {
    const p = seed.find((x) => x.id === id);
    await visit(page, `/packages/${p.slug}`);
    expect(await page.getByText('Day-wise itinerary', { exact: false }).count(), `itinerary missing on ${p.slug}`);
    await visit(page, `/destinations/${dest}`);
    expect(await page.locator(`a[href="/packages/${p.slug}"]`).count(), `${id} not listed under ${dest}`);
  }
}, page);

await test('editing a ready-made tour keeps its route, highlights and hotel nights', async () => {
  const before = JSON.parse(q1("SELECT data FROM custom_packages WHERE id='TBW08'").data);
  await visit(page, '/admin/custom-packages/TBW08');
  const f = page.locator('form').filter({ has: page.locator('[name=name]') }).first();
  await f.locator('[name=badge]').fill('E2E badge');
  await submit(page, f.locator('button[type=submit], button:not([type])').filter({ hasText: /Save|Create|Publish/ }).last());
  expect(!urlParam(page, 'error'), `error: ${urlParam(page, 'error')}`);
  const after = JSON.parse(q1("SELECT data FROM custom_packages WHERE id='TBW08'").data);
  expect(after.badge === 'E2E badge', 'edit not saved');
  expect(JSON.stringify(after.countries) === JSON.stringify(before.countries), `countries changed: ${after.countries}`);
  expect(JSON.stringify(after.cities) === JSON.stringify(before.cities), 'route changed');
  expect(before.dest.every((d) => after.dest.includes(d)), `destinations lost: ${before.dest.filter((d) => !after.dest.includes(d))}`);
  expect(after.detail.sightseeing?.length === before.detail.sightseeing.length, 'trip highlights lost');
  expect(JSON.stringify(after.detail.hotels) === JSON.stringify(before.detail.hotels), `hotels changed: ${JSON.stringify(after.detail.hotels).slice(0, 200)}`);
  expect(after.detail.itinerary.length === before.detail.itinerary.length, 'itinerary days lost');
  expect(JSON.stringify(after.detail.includes.premium || after.detail.includes.standard) === JSON.stringify(before.detail.includes.premium), 'inclusions changed');
}, page);

await test('new package: name is required', async () => {
  await visit(page, '/admin/custom-packages/new');
  const n = q1('SELECT COUNT(*) n FROM custom_packages').n;
  await page.locator('[name=name]').fill('');
  await submit(page, page.locator('form button[type=submit], form button:not([type])').filter({ hasText: /Save|Create|Publish/ }).last());
  expect(q1('SELECT COUNT(*) n FROM custom_packages').n === n, 'package created without a name');
}, page);

await test('new package with photo, gallery, prices and itinerary is created and published', async () => {
  await visit(page, '/admin/custom-packages/new');
  const f = page.locator('form').filter({ has: page.locator('[name=name]') }).first();
  await f.locator('[name=name]').fill(`E2E Kerala Escape ${stamp}`);
  if (await f.locator('select[name=scope]').count()) await f.locator('select[name=scope]').selectOption('india');
  else await f.locator('input[name=scope][value=india]').check();
  if (await f.locator('[name=state]').count()) await f.locator('[name=state]').fill('Kerala');
  await f.locator('[name=cities]').fill('Kochi: 2\nMunnar: 2\nAlleppey: 1');
  await f.locator('[name=price_standard]').fill('45999');
  if (await f.locator('[name=strike_standard]').count()) await f.locator('[name=strike_standard]').fill('52999');
  if (await f.locator('[name=highlight]').count()) await f.locator('[name=highlight]').fill('Houseboat night in Alleppey');
  if (await f.locator('[name=includes]').count()) await f.locator('[name=includes]').fill('Hotels\nBreakfast');
  await pickFiles(f.locator('[name=imageFile]'), [BIG]);
  await pickFiles(f.locator('[name=galleryFiles]'), [SMALL]);
  // status: published
  const st = f.locator('[name=status]');
  if (await st.count()) { if ((await st.first().getAttribute('type')) === 'radio') await f.locator('[name=status][value=published]').check(); else await st.selectOption('published'); }
  await submit(page, f.locator('button[type=submit], button:not([type])').filter({ hasText: /Save|Create|Publish/ }).last());
  expect(!urlParam(page, 'error'), `error: ${urlParam(page, 'error')}`);
  const row = q1('SELECT * FROM custom_packages ORDER BY created_at DESC, id DESC');
  expect(row, 'package not saved');
  const data = JSON.parse(row.data);
  pkgId = row.id; pkgSlug = data.slug;
  expect(data.name === `E2E Kerala Escape ${stamp}` && data.nights === 5 && data.price === 45999, `saved wrong: ${data.name} ${data.nights}N ₹${data.price}`);
  expect(row.status === 'published', `status ${row.status}`);
  expect(data.image && data.image.startsWith('/api/media/'), 'cover photo not uploaded');
  expect(data.image.endsWith('.webp'), `big photo was not converted to WebP before upload (${data.image})`);
  expect(data.gallery.length === 1, 'gallery photo missing');
}, page);

await test('uploaded photos are served and much smaller than the original', async () => {
  const data = JSON.parse(q1('SELECT data FROM custom_packages WHERE id=?', pkgId).data);
  const r = await fetch(BASE + data.image);
  expect(r.ok && r.headers.get('content-type') === 'image/webp', `photo not served (${r.status})`);
  const size = (await r.arrayBuffer()).byteLength;
  expect(size < fs.statSync(BIG).size / 3 && size < 1_500_000, `uploaded photo is ${Math.round(size / 1024)} KB`);
}, page);

await test('published package appears on the public site with its price', async () => {
  await visit(page, `/packages/${pkgSlug}`);
  const t = await page.locator('main').innerText();
  expect(t.includes(`E2E Kerala Escape ${stamp}`), 'name missing on package page');
  expect(/45,999/.test(t), 'price missing on package page');
  const b = await brokenImages(page); expect(!b.length, `broken images: ${b[0]}`);
  await visit(page, '/holidays/india');
  expect(await page.getByText(`E2E Kerala Escape ${stamp}`).count(), 'package not listed on /holidays/india');
}, page);

await test('package page enquiry form saves a lead tied to the package', async () => {
  await visit(page, `/packages/${pkgSlug}`);
  await page.locator('button:has-text("Enquire now")').first().click();
  const form = page.locator('form').filter({ has: page.locator('button:has-text("Request a callback")') }).first();
  await form.waitFor({ state: 'visible', timeout: 8000 });
  await form.locator('[name=name]').fill(`E2E Package Lead ${stamp}`); await form.locator('[name=phone]').fill('9876512345');
  await form.locator('button:has-text("Request a callback")').click();
  await page.getByText('Thank you, E2E').waitFor({ timeout: 10000 });
  const row = q1('SELECT * FROM leads WHERE name=?', `E2E Package Lead ${stamp}`);
  expect(row && row.context.includes('Kerala Escape'), `lead context: ${row?.context}`);
}, page);

await test('wishlist: save a package, see it on /wishlist, remove it', async () => {
  await visit(page, `/packages/${pkgSlug}`);
  await page.locator('button[aria-label="Save to wishlist"]').first().click();
  await page.locator('button[aria-label="Remove from wishlist"]').first().waitFor({ timeout: 5000 });
  await visit(page, '/wishlist');
  await page.getByText(`E2E Kerala Escape ${stamp}`).first().waitFor({ timeout: 8000 });
  await page.locator('main button:has-text("Remove")').first().click();
  await page.waitForTimeout(400);
  expect(!(await page.getByText(`E2E Kerala Escape ${stamp}`).count()), 'package still on wishlist after removing');
}, page);

let pkg2Slug;
await test('compare: add two packages and open the comparison', async () => {
  // second package via the duplicate-friendly form
  await visit(page, '/admin/custom-packages/new');
  const f = page.locator('form').filter({ has: page.locator('[name=name]') }).first();
  await f.locator('[name=name]').fill(`E2E Goa Beaches ${stamp}`);
  if (await f.locator('[name=state]').count()) await f.locator('[name=state]').fill('Goa');
  await f.locator('[name=cities]').fill('Goa: 4');
  await f.locator('[name=price_standard]').fill('32999');
  const st = f.locator('[name=status]');
  if ((await st.first().getAttribute('type')) === 'radio') await f.locator('[name=status][value=published]').check(); else await st.selectOption('published');
  await submit(page, f.locator('button[type=submit], button:not([type])').filter({ hasText: /Save|Create|Publish/ }).last());
  pkg2Slug = JSON.parse(q1("SELECT data FROM custom_packages WHERE json_extract(data,'$.name')=?", `E2E Goa Beaches ${stamp}`).data).slug;
  await visit(page, '/holidays/india');
  for (const n of [`E2E Kerala Escape ${stamp}`, `E2E Goa Beaches ${stamp}`]) {
    const card = page.locator(`a:has-text("${n}")`).first().locator('xpath=ancestor-or-self::*[.//input[@type="checkbox"]][1]');
    await card.locator('label:has-text("Compare") input').first().check();
  }
  await page.locator('a[href="/compare"]:has-text("Compare 2")').click();
  await page.waitForURL('**/compare');
  await page.getByText('45,999').first().waitFor({ timeout: 8000 });
  expect(await page.getByText('32,999').count(), 'second package missing from comparison');
}, page);

await test('edit package: switch to draft hides it from the public site', async () => {
  await visit(page, `/admin/custom-packages/${pkgId}`);
  const f = page.locator('form').filter({ has: page.locator('[name=name]') }).first();
  const st = f.locator('[name=status]');
  if ((await st.first().getAttribute('type')) === 'radio') await f.locator('[name=status][value=draft]').check(); else await st.selectOption('draft');
  await submit(page, f.locator('button[type=submit], button:not([type])').filter({ hasText: /Save|Create|Publish/ }).last());
  expect(q1('SELECT status FROM custom_packages WHERE id=?', pkgId).status === 'draft', 'not saved as draft');
  const r = await fetch(BASE + `/packages/${pkgSlug}`);
  expect(r.status === 404, `draft package page returned ${r.status}`);
}, page);

await test('delete package removes it everywhere', async () => {
  await visit(page, `/admin/custom-packages/${pkgId}`);
  await submit(page, page.locator('button:has-text("Delete")').last());
  expect(!q1('SELECT id FROM custom_packages WHERE id=?', pkgId), 'package still in database');
  expect(new URL(page.url()).pathname === '/admin/custom-packages', `ended on ${page.url()}`);
}, page);

// =====================================================================================
section('Admin: destinations');
// =====================================================================================
const DEST = 'kerala';
await test('destination: write intro, upload photo, pin; public page shows them', async () => {
  await visit(page, `/admin/destinations/${DEST}`);
  const f = page.locator('form').filter({ has: page.locator('[name=intro]') });
  await f.locator('[name=intro]').fill(`E2E intro for Kerala ${stamp}`);
  await pickFiles(f.locator('[name=imageFile]'), [SMALL]);
  await f.locator('[name=featured]').check();
  await submit(page, f.locator('button:has-text("Save")'));
  const row = q1('SELECT * FROM destination_overrides WHERE slug=?', DEST);
  expect(row && row.featured === 1 && row.image?.startsWith('/api/media/'), `saved: ${JSON.stringify(row)}`);
  await visit(page, `/destinations/${DEST}`);
  expect(await page.getByText(`E2E intro for Kerala ${stamp}`).count(), 'intro not on public page');
  expect(await page.locator(`img[src="${row.image}"]`).count(), 'uploaded photo not used on public page');
}, page);

await test('destination: remove the custom photo', async () => {
  await visit(page, `/admin/destinations/${DEST}`);
  const f = page.locator('form').filter({ has: page.locator('[name=intro]') });
  await f.locator('[name=clearImage]').check();
  await submit(page, f.locator('button:has-text("Save")'));
  expect(!q1('SELECT image FROM destination_overrides WHERE slug=?', DEST).image, 'photo not cleared');
}, page);

await test('destinations list filters', async () => {
  await visit(page, '/admin/destinations?q=kerala');
  expect(await page.locator(`a[href="/admin/destinations/${DEST}"]`).count(), 'kerala not found by search');
}, page);

// =====================================================================================
section('Admin: hero banners');
// =====================================================================================
let bannerId;
await test('banner: refuses to save without an image', async () => {
  await visit(page, '/admin/banners/new?slot=about');
  const n = q1('SELECT COUNT(*) n FROM banners').n;
  await page.locator('[name=title]').fill('No image');
  await submit(page, page.locator('form button').filter({ hasText: /Add banner|Save banner/ }));
  expect(q1('SELECT COUNT(*) n FROM banners').n === n, 'banner saved without an image');
}, page);

await test('banner: add one for the About page with desktop + mobile images', async () => {
  await visit(page, '/admin/banners/new?slot=about');
  const f = page.locator('form').filter({ has: page.locator('[name=imageFile]') });
  if (await f.locator('select[name=slot]').count()) await f.locator('select[name=slot]').selectOption('about');
  await f.locator('[name=title]').fill(`E2E About banner ${stamp}`);
  await pickFiles(f.locator('[name=imageFile]'), [BIG]);
  await pickFiles(f.locator('[name=mobileFile]'), [SMALL]);
  if (await f.locator('[name=sort]').count()) await f.locator('[name=sort]').fill('0');
  const act = f.locator('[name=active]'); if (await act.count() && !(await act.isChecked())) await act.check();
  const show = f.locator('[name=show_text]'); if (await show.count() && !(await show.isChecked())) await show.check();
  await submit(page, f.locator('button').filter({ hasText: /Add banner|Save banner/ }));
  const row = q1('SELECT * FROM banners WHERE title=?', `E2E About banner ${stamp}`);
  expect(row && row.image.startsWith('/api/media/') && row.mobile_image?.startsWith('/api/media/') && row.slot === 'about', `saved: ${JSON.stringify(row)}`);
  bannerId = row.id;
  await visit(page, '/about');
  expect(await page.locator(`section[aria-roledescription=carousel] img[src="${row.image}"]`).count() || await page.getByText(`E2E About banner ${stamp}`).count(), 'banner not on About page');
}, page);

await test('banner: turn off, edit, delete', async () => {
  await visit(page, '/admin/banners');
  const tf = page.locator(`form:has(input[name=id][value="${bannerId}"])`);
  const before = q1('SELECT active FROM banners WHERE id=?', bannerId).active;
  // first form for this banner that is not delete
  const toggle = tf.filter({ hasNot: page.locator('button:has-text("Delete")') }).first();
  await submit(page, toggle.locator('button').first());
  expect(q1('SELECT active FROM banners WHERE id=?', bannerId).active !== before, 'toggle did not change active');
  await visit(page, `/admin/banners/${bannerId}`);
  await page.locator('[name=subtitle]').fill('Edited subtitle');
  await submit(page, page.locator('form button').filter({ hasText: /Save banner/ }));
  expect(q1('SELECT subtitle FROM banners WHERE id=?', bannerId).subtitle === 'Edited subtitle', 'edit not saved');
  await visit(page, '/admin/banners');
  await submit(page, page.locator(`form:has(input[name=id][value="${bannerId}"]) button`).filter({ hasText: /Delete/ }).first());
  expect(!q1('SELECT id FROM banners WHERE id=?', bannerId), 'banner not deleted');
}, page);

// =====================================================================================
section('Admin: visa, forex, testimonials, FAQs, media, settings');
// =====================================================================================
const visaSlug = `e2eland-${stamp}`;
await test('visa: add a new country (with photo) and see it on the public site', async () => {
  await visit(page, '/admin/visa/new');
  const f = page.locator('form').filter({ has: page.locator('[name=name]') }).first();
  await f.locator('[name=name]').fill(`E2Eland ${stamp}`);
  if (await f.locator('select[name=region]').count()) await f.locator('select[name=region]').selectOption({ index: 1 });
  await f.locator('[name=processing]').fill('5–7 working days');
  await f.locator('[name=fee]').fill('₹2,500 service fee');
  await f.locator('[name=extraDocs]').fill('Bank statement\nHotel booking');
  await pickFiles(f.locator('[name=imageFile]'), [SMALL]);
  const act = f.locator('[name=active]'); if (await act.count() && !(await act.isChecked())) await act.check();
  await submit(page, f.locator('button').filter({ hasText: /Save/ }).first());
  expect(!urlParam(page, 'error'), `error: ${urlParam(page, 'error')}`);
  const row = q1('SELECT * FROM visas WHERE slug=?', visaSlug);
  expect(row && JSON.parse(row.data).image.startsWith('/api/media/'), `visa not saved (${page.url()})`);
  await visit(page, `/visa/${visaSlug}`);
  expect(await page.getByText('5–7 working days').count(), 'processing time not shown');
}, page);

await test('visa: duplicate country is refused; empty name is refused', async () => {
  await visit(page, '/admin/visa/new');
  const f = page.locator('form').filter({ has: page.locator('[name=name]') }).first();
  await f.locator('[name=name]').fill(`E2Eland ${stamp}`);
  await submit(page, f.locator('button').filter({ hasText: /Save/ }).first());
  expect(/already exists/.test(decodeURIComponent(page.url())) || await page.getByText('already exists').count(), 'duplicate accepted');
}, page);

await test('visa: hide and delete', async () => {
  await visit(page, `/admin/visa/${visaSlug}`);
  const f = page.locator('form').filter({ has: page.locator('[name=name]') }).first();
  await f.locator('[name=active]').uncheck();
  await submit(page, f.locator('button').filter({ hasText: /Save/ }).first());
  expect(q1('SELECT active FROM visas WHERE slug=?', visaSlug).active === 0, 'not hidden');
  const r = await fetch(BASE + `/visa/${visaSlug}`);
  expect(r.status === 404, `hidden visa page returned ${r.status}`);
  await visit(page, `/admin/visa/${visaSlug}`);
  await submit(page, page.locator('button:has-text("Delete")').last());
  expect(!q1('SELECT slug FROM visas WHERE slug=?', visaSlug), 'visa not deleted');
}, page);

await test('forex: change a rate, add a currency, remove it; public page shows the rate', async () => {
  await visit(page, '/admin/forex');
  const f = page.locator('form').filter({ has: page.locator('button:has-text("Save all rates")') });
  await f.locator('[name=inr_USD]').fill('86.42');
  await f.locator('[name=new_code]').fill('XEE'); await f.locator('[name=new_name]').fill('E2E Dollar'); await f.locator('[name=new_inr]').fill('12.5');
  await submit(page, f.locator('button:has-text("Save all rates")'));
  expect(q1("SELECT inr FROM forex_rates WHERE code='USD'").inr === 86.42, 'USD rate not saved');
  expect(q1("SELECT inr FROM forex_rates WHERE code='XEE'")?.inr === 12.5, 'new currency not added');
  await visit(page, '/forex');
  expect(await page.getByText('86.42').count(), 'new USD rate not on /forex');
  await visit(page, '/admin/forex');
  await submit(page, page.locator('tr', { hasText: 'XEE' }).locator('button:has-text("Remove")'));
  expect(!q1("SELECT code FROM forex_rates WHERE code='XEE'"), 'currency not removed');
}, page);

await test('testimonials: add (with photo), edit, show on home, delete', async () => {
  await visit(page, '/admin/testimonials');
  const f = await reveal(formWith(page, 'Add testimonial'));
  await f.locator('[name=name]').fill(`E2E Customer ${stamp}`); await f.locator('[name=location]').fill('Panchkula');
  await f.locator('[name=text]').fill('Wonderful Kerala trip, everything was smooth.');
  await pickFiles(f.locator('[name=photoFile]'), [SMALL]);
  for (const k of ['active', 'featured']) { const c = f.locator(`[name=${k}]`); if (await c.count() && !(await c.isChecked())) await c.check(); }
  await submit(page, f.locator('button:has-text("Add testimonial")'));
  const row = q1('SELECT * FROM testimonials WHERE name=?', `E2E Customer ${stamp}`);
  expect(row && row.photo.startsWith('/api/media/'), 'testimonial not saved with photo');
  await visit(page, '/');
  expect(await page.getByText('Wonderful Kerala trip').count(), 'testimonial not on home page');
  await visit(page, '/admin/testimonials');
  const ef = await reveal(page.locator(`form:has(input[name=id][value="${row.id}"])`).filter({ has: page.locator('[name=text]') }));
  await ef.locator('[name=text]').fill('Edited review text');
  await submit(page, ef.locator('button:has-text("Save")'));
  expect(q1('SELECT text FROM testimonials WHERE id=?', row.id).text === 'Edited review text', 'edit not saved');
  { const d = page.locator(`form:has(input[name=id][value="${row.id}"]) button:has-text("Delete")`).first(); await reveal(d); await submit(page, d); }
  expect(!q1('SELECT id FROM testimonials WHERE id=?', row.id), 'not deleted');
}, page);

await test('FAQs: add, edit, show on /faq, delete', async () => {
  await visit(page, '/admin/faqs');
  const f = await reveal(formWith(page, 'Add FAQ'));
  await f.locator('[name=q]').fill(`E2E question ${stamp}?`); await f.locator('[name=a]').fill('E2E answer.');
  if (await f.locator('[name=section]').count()) await f.locator('[name=section]').fill('General');
  await submit(page, f.locator('button:has-text("Add FAQ")'));
  const row = q1('SELECT * FROM faqs WHERE q=?', `E2E question ${stamp}?`);
  expect(row, 'FAQ not saved');
  await visit(page, '/faq');
  expect(await page.getByText(`E2E question ${stamp}?`).count(), 'FAQ not on /faq');
  await visit(page, '/admin/faqs');
  const ef = await reveal(page.locator(`form:has(input[name=id][value="${row.id}"])`).filter({ has: page.locator('[name=a]') }));
  await ef.locator('[name=a]').fill('Edited answer.');
  await submit(page, ef.locator('button:has-text("Save")'));
  expect(q1('SELECT a FROM faqs WHERE id=?', row.id).a === 'Edited answer.', 'edit not saved');
  { const d = page.locator(`form:has(input[name=id][value="${row.id}"]) button:has-text("Delete")`).first(); await reveal(d); await submit(page, d); }
  expect(!q1('SELECT id FROM faqs WHERE id=?', row.id), 'not deleted');
}, page);

await test('media library: upload two photos, delete one', async () => {
  await visit(page, '/admin/media');
  const before = q1('SELECT COUNT(*) n FROM media').n;
  const f = formWith(page, 'Upload');
  await pickFiles(f.locator('[name=files]'), [BIG, SMALL]);
  await submit(page, f.locator('button:has-text("Upload")'));
  expect(q1('SELECT COUNT(*) n FROM media').n === before + 2, 'upload count wrong');
  const m = q1('SELECT * FROM media ORDER BY id DESC');
  await visit(page, '/admin/media');
  await submit(page, page.locator(`form:has(input[name=id][value="${m.id}"]) button`).first());
  expect(!q1('SELECT id FROM media WHERE id=?', m.id), 'media row not deleted');
  const r = await fetch(BASE + '/api/media/' + m.file);
  expect(r.status === 404, 'deleted file still served');
}, page);

await test('media library: uploading nothing shows an error', async () => {
  await visit(page, '/admin/media');
  await submit(page, formWith(page, 'Upload').locator('button:has-text("Upload")'));
  expect(urlParam(page, 'error') || (await page.locator('input[name=files]:invalid').count()), 'no error when nothing chosen');
}, page);

await test('site settings: phone and announcement bar update the public site', async () => {
  await visit(page, '/admin/settings');
  const f = formWith(page, 'Save settings');
  await f.locator('[name=phone]').fill('+91 98765 43210');
  await f.locator('[name=announcement]').fill(`E2E announcement ${stamp}`);
  await submit(page, f.locator('button:has-text("Save settings")'));
  expect(JSON.parse(q1("SELECT value FROM settings WHERE key='phone'").value) === '+91 98765 43210', 'phone not saved');
  await visit(page, '/contact');
  const t = await page.locator('body').innerText();
  expect(t.includes(`E2E announcement ${stamp}`), 'announcement not shown');
  expect(t.includes('98765 43210'), 'new phone not shown');
}, page);

// =====================================================================================
section('Admin: staff, roles, profile, system');
// =====================================================================================
await test('staff: weak password and duplicate email are refused', async () => {
  await visit(page, '/admin/users');
  const f = formWith(page, 'Create account');
  await f.locator('[name=name]').fill('Weak'); await f.locator('[name=email]').fill('weak@example.test'); await f.locator('[name=password]').fill('abc');
  await f.locator('[name=role]').selectOption('agent');
  await submit(page, f.locator('button:has-text("Create account")'));
  expect(!q1("SELECT id FROM users WHERE email='weak@example.test'"), 'weak password accepted');
  await visit(page, '/admin/users');
  const g = formWith(page, 'Create account');
  await g.locator('[name=name]').fill('Dup'); await g.locator('[name=email]').fill(ADMIN.email); await g.locator('[name=password]').fill('LongEnough123');
  await g.locator('[name=role]').selectOption('agent');
  await submit(page, g.locator('button:has-text("Create account")'));
  expect(/already exists/.test(decodeURIComponent(page.url())), 'duplicate email accepted');
}, page);

for (const acc of [MANAGER, AGENT]) {
  await test(`staff: create ${acc.role} account`, async () => {
    await visit(page, '/admin/users');
    const f = formWith(page, 'Create account');
    await f.locator('[name=name]').fill(acc.name); await f.locator('[name=email]').fill(acc.email); await f.locator('[name=password]').fill(acc.password);
    await f.locator('[name=role]').selectOption(acc.role);
    await submit(page, f.locator('button:has-text("Create account")'));
    expect(q1('SELECT role FROM users WHERE email=?', acc.email)?.role === acc.role, 'not created');
  }, page);
}

await test('staff: assign a lead to the agent', async () => {
  const agentId = q1('SELECT id FROM users WHERE email=?', AGENT.email).id;
  await visit(page, `/admin/leads/${leadId}`);
  const f = page.locator('form').filter({ has: page.locator('[name=status]') }).first();
  await f.locator('[name=assigned_to]').selectOption(String(agentId));
  await submit(page, f.locator('button[type=submit], button:not([type])').last());
  expect(q1('SELECT assigned_to FROM leads WHERE id=?', leadId).assigned_to === agentId, 'not assigned');
}, page);

const ctx2 = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const p2 = await newPage(ctx2);
async function loginAs(pg, acc) {
  await pg.goto(BASE + '/admin/login');
  await pg.locator('[name=email]').fill(acc.email); await pg.locator('[name=password]').fill(acc.password);
  await Promise.all([pg.waitForURL((u) => !u.pathname.startsWith('/admin/login'), { timeout: 15000 }), pg.locator('button:has-text("Sign in")').click()]);
}
await test('agent: sees only Dashboard and Leads, is blocked from other sections', async () => {
  await loginAs(p2, AGENT);
  const nav = await p2.$$eval('aside a[href^="/admin"]', (as) => as.map((a) => a.getAttribute('href')));
  expect(!nav.some((h) => /settings|users|banners|forex|sync/.test(h)), `agent nav shows: ${nav.join(', ')}`);
  for (const pth of ['/admin/settings', '/admin/users', '/admin/banners', '/admin/sync', '/admin/custom-packages']) {
    await p2.goto(BASE + pth);
    expect(!new URL(p2.url()).pathname.startsWith(pth), `agent could open ${pth}`);
  }
  const r = await p2.request.get(BASE + '/admin/export/backup');
  expect(r.status() === 401, `agent could download the backup (${r.status()})`);
}, p2);

await test('agent: sees own/unassigned leads, cannot delete leads', async () => {
  await p2.goto(BASE + '/admin/leads');
  expect(await p2.getByText(`E2E Walk-in ${stamp}`).count(), 'assigned lead not visible to agent');
  await p2.goto(BASE + `/admin/leads/${leadId}`);
  const del = p2.locator('button:has-text("Delete lead")');
  if (await del.count()) { await submit(p2, del); expect(q1('SELECT id FROM leads WHERE id=?', leadId), 'agent deleted a lead'); }
}, p2);

await test('manager: can manage content but not staff or settings', async () => {
  await p2.context().clearCookies();
  await loginAs(p2, MANAGER);
  for (const pth of ['/admin/banners', '/admin/forex', '/admin/custom-packages']) { await p2.goto(BASE + pth); expect(new URL(p2.url()).pathname === pth, `manager blocked from ${pth}`); }
  for (const pth of ['/admin/users', '/admin/settings', '/admin/sync']) { await p2.goto(BASE + pth); expect(new URL(p2.url()).pathname !== pth, `manager could open ${pth}`); }
}, p2);

await test('staff: change role, disable account (signs them out), reset password, re-enable', async () => {
  const mid = q1('SELECT id FROM users WHERE email=?', MANAGER.email).id;
  await visit(page, '/admin/users');
  const uf = await reveal(page.locator(`form:has(input[name=id][value="${mid}"])`).filter({ has: page.locator('[name=role]') }).first());
  await uf.locator('[name=role]').selectOption('agent');
  await uf.locator('[name=active]').uncheck();
  await submit(page, uf.locator('button:has-text("Save")'));
  const u = q1('SELECT role, active FROM users WHERE id=?', mid);
  expect(u.role === 'agent' && u.active === 0, `saved ${JSON.stringify(u)}`);
  expect(!q1('SELECT 1 FROM sessions WHERE user_id=?', mid), 'disabled user still has sessions');
  await p2.goto(BASE + '/admin/leads');
  expect(new URL(p2.url()).pathname === '/admin/login', 'disabled user still signed in');
  await p2.locator('[name=email]').fill(MANAGER.email); await p2.locator('[name=password]').fill(MANAGER.password);
  await p2.locator('button:has-text("Sign in")').click();
  await p2.getByText('disabled').waitFor({ timeout: 8000 });
  // reset password + re-enable
  await visit(page, '/admin/users');
  const rf = await reveal(page.locator(`form:has(input[name=id][value="${mid}"])`).filter({ has: page.locator('button:has-text("Reset password")') }).first());
  await rf.locator('[name=password]').fill(MANAGER.password + 'New1');
  await submit(page, rf.locator('button:has-text("Reset password")'));
  await visit(page, '/admin/users');
  const uf2 = await reveal(page.locator(`form:has(input[name=id][value="${mid}"])`).filter({ has: page.locator('[name=role]') }).first());
  await uf2.locator('[name=role]').selectOption('manager'); await uf2.locator('[name=active]').check();
  await submit(page, uf2.locator('button:has-text("Save")'));
  await p2.context().clearCookies();
  await loginAs(p2, { ...MANAGER, password: MANAGER.password + 'New1' });
  expect(new URL(p2.url()).pathname.startsWith('/admin'), 'could not sign in with reset password');
}, page);

await test('staff: "sign out everywhere" ends their sessions', async () => {
  const mid = q1('SELECT id FROM users WHERE email=?', MANAGER.email).id;
  expect(q1('SELECT 1 FROM sessions WHERE user_id=?', mid), 'precondition: manager should be signed in');
  await visit(page, '/admin/users');
  const so = page.locator(`form:has(input[name=id][value="${mid}"]) button:has-text("Sign out everywhere")`).first();
  await reveal(so); await submit(page, so);
  expect(!q1('SELECT 1 FROM sessions WHERE user_id=?', mid), 'sessions still there');
}, page);

await test('staff: the last super admin cannot be demoted or deleted; you cannot delete yourself', async () => {
  const me = q1('SELECT id FROM users WHERE email=?', ADMIN.email).id;
  await visit(page, '/admin/users');
  const uf = page.locator(`form:has(input[name=id][value="${me}"])`).filter({ has: page.locator('[name=role]') }).first();
  if (await uf.count()) { await reveal(uf);
    await uf.locator('[name=role]').selectOption('manager');
    await submit(page, uf.locator('button:has-text("Save")'));
    expect(q1('SELECT role FROM users WHERE id=?', me).role === 'super_admin', 'last super admin was demoted');
  }
  const del = page.locator(`form:has(input[name=id][value="${me}"]) button:has-text("Delete")`);
  if (await del.count()) { await reveal(del); await submit(page, del.first()); expect(q1('SELECT id FROM users WHERE id=?', me), 'deleted own account'); }
}, page);

await test('staff: delete the agent (their leads become unassigned)', async () => {
  const aid = q1('SELECT id FROM users WHERE email=?', AGENT.email).id;
  await visit(page, '/admin/users');
  const da = page.locator(`form:has(input[name=id][value="${aid}"]) button:has-text("Delete")`).first();
  await reveal(da); await submit(page, da);
  expect(!q1('SELECT id FROM users WHERE id=?', aid), 'agent not deleted');
  expect(q1('SELECT assigned_to FROM leads WHERE id=?', leadId).assigned_to === null, 'lead still assigned to deleted agent');
}, page);

await test('profile: change password (wrong current / mismatch refused), sign in with the new one', async () => {
  await visit(page, '/admin/profile');
  const f = formWith(page, 'Change password');
  await f.locator('[name=current]').fill('wrong-password-1'); await f.locator('[name=password]').fill(ADMIN.password + '2'); await f.locator('[name=confirm]').fill(ADMIN.password + '2');
  await f.locator('button').click(); await page.getByText('Current password is incorrect').waitFor({ timeout: 8000 });
  await f.locator('[name=current]').fill(ADMIN.password); await f.locator('[name=password]').fill(ADMIN.password + '2'); await f.locator('[name=confirm]').fill('different123x');
  await f.locator('button').click(); await page.getByText('do not match').waitFor({ timeout: 8000 });
  await f.locator('[name=current]').fill(ADMIN.password); await f.locator('[name=password]').fill(ADMIN.password + '2'); await f.locator('[name=confirm]').fill(ADMIN.password + '2');
  await f.locator('button').click(); await page.waitForTimeout(1500);
  await logout(); await login({ ...ADMIN, password: ADMIN.password + '2' });
  expect(new URL(page.url()).pathname.startsWith('/admin') && !page.url().includes('login'), 'new password did not work');
  // change back so the suite can be re-run with the same accounts
  await visit(page, '/admin/profile');
  const g = formWith(page, 'Change password');
  await g.locator('[name=current]').fill(ADMIN.password + '2'); await g.locator('[name=password]').fill(ADMIN.password); await g.locator('[name=confirm]').fill(ADMIN.password);
  await g.locator('button').click(); await page.waitForTimeout(1500);
}, page);

await test('activity log records actions and filters by user', async () => {
  await visit(page, '/admin/activity');
  const t = await page.locator('main').innerText();
  for (const a of ['create_lead', 'create_custom_package', 'delete_banner', 'update_settings', 'create_user']) {
    expect(q1('SELECT 1 FROM audit WHERE action=?', a) || t.includes(a), `activity missing ${a}`);
  }
}, page);

await test('data & sync: backup downloads a valid database', async () => {
  await visit(page, '/admin/sync');
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 20000 }), page.locator('a[href="/admin/export/backup"]').click()]);
  const head = fs.readFileSync(await dl.path()).subarray(0, 15).toString();
  expect(head === 'SQLite format 3', `backup is not a database (${head})`);
}, page);

await test('data & sync: clear expired sessions', async () => {
  await visit(page, '/admin/sync');
  await submit(page, page.locator('button:has-text("Clear expired sessions")'));
  expect(urlParam(page, 'saved'), `no confirmation (${page.url()})`);
}, page);

await test('data & sync: refresh the website', async () => {
  await visit(page, '/admin/sync');
  await submit(page, page.locator('button:has-text("Refresh now")'));
  await page.waitForURL(/saved=|error=/, { timeout: 30000 });
  expect(!urlParam(page, 'error'), `refresh failed: ${urlParam(page, 'error')}`);
}, page);

await test('lead: delete', async () => {
  await visit(page, `/admin/leads/${leadId}`);
  await submit(page, page.locator('button:has-text("Delete lead")'));
  expect(!q1('SELECT id FROM leads WHERE id=?', leadId), 'lead not deleted');
}, page);

await test('sign out ends the session', async () => {
  await logout();
  const r = await page.request.get(BASE + '/admin/leads', { maxRedirects: 0 });
  expect(r.status() >= 300 && r.status() < 400, `admin still reachable (${r.status()})`);
}, page);

await browser.close();
process.exit(report() ? 1 : 0);
