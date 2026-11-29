// Harvests Thomas Cook India holiday packages by loading the public listing (SRP) and
// package-detail (PDP) pages in headless Chrome and reading the data the page itself renders.
// Usage: node scripts/harvest.mjs srp|pdp [limit]
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const ROOT = path.resolve(import.meta.dirname, '..');
const RAW = path.join(ROOT, 'data/raw');
const PHASE = process.argv[2] || 'srp';
const LIMIT = Number(process.argv[3] || 0);
const WORKERS = Number(process.env.WORKERS || 1);
const DELAY = Number(process.env.DELAY || 4000);
const PORT = 9333;
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const BLOCK = ['*.jpg', '*.jpeg', '*.png', '*.gif', '*.webp', '*.avif', '*.svg', '*.woff', '*.woff2', '*.ttf', '*.mp4',
  '*doubleclick*', '*google-analytics*', '*googletagmanager*', '*googleadservices*', '*facebook*', '*moengage*',
  '*saleassist*', '*clarity.ms*', '*criteo*', '*bing.com*', '*hotjar*', '*analytics.google*', '*google.com/rmkt*',
  '*google.co.in/pagead*', '*google.com/pagead*', '*youtube*', '*/googleTagManager.js', '*fonts.googleapis*', '*fonts.gstatic*'];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const slug = (s) => String(s).toLowerCase().replace(/&/g, ' ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

async function launch() {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'tbharvest-'));
  const proc = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`,
    '--no-first-run', '--no-default-browser-check', '--disable-gpu', '--blink-settings=imagesEnabled=false',
    '--window-size=1366,900', 'about:blank'], { stdio: 'ignore' });
  for (let i = 0; i < 50; i++) {
    try { const r = await fetch(`http://127.0.0.1:${PORT}/json/version`); if (r.ok) return proc; } catch {}
    await sleep(200);
  }
  throw new Error('chrome did not start');
}

class Tab {
  async open() {
    const r = await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: 'PUT' });
    const t = await r.json();
    this.id = t.id;
    this.ws = new WebSocket(t.webSocketDebuggerUrl);
    this.seq = 0; this.pending = new Map();
    this.ws.onmessage = (e) => {
      const m = JSON.parse(e.data);
      if (m.id && this.pending.has(m.id)) { const p = this.pending.get(m.id); this.pending.delete(m.id); m.error ? p.rej(new Error(m.error.message)) : p.res(m.result); }
    };
    await new Promise((res, rej) => { this.ws.onopen = res; this.ws.onerror = rej; });
    await this.send('Network.enable');
    await this.send('Network.setBlockedURLs', { urls: BLOCK });
    await this.send('Page.enable');
    await this.send('Network.setUserAgentOverride', { userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36' });
    return this;
  }
  send(method, params = {}) {
    const id = ++this.seq;
    return new Promise((res, rej) => {
      this.pending.set(id, { res, rej });
      this.ws.send(JSON.stringify({ id, method, params }));
      setTimeout(() => { if (this.pending.has(id)) { this.pending.delete(id); rej(new Error('timeout ' + method)); } }, 60000);
    });
  }
  async eval(expr) {
    const r = await this.send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || 'eval error');
    return r.result.value;
  }
  async goto(url) { await this.send('Page.navigate', { url }); }
}

// ---- in-page extractors (strings evaluated in page) ----
const SRP_PROBE = `(() => {
  const el = document.querySelector('.srp-vue'); if (!el || !el.__vue_app__) return null;
  const st = el.__vue_app__._instance.setupState;
  if (!st.packagesFetched && !(st.packageData && st.packageData.length)) return null;
  const pd = JSON.parse(JSON.stringify(st.packageData || []));
  return { title: document.title, h1: (document.querySelector('h1')||{}).innerText || '', total: pd.length,
    seoText: (document.querySelector('.seo_content, .seoContent, .about_destination, .srp-seo-content')||{}).innerText || '',
    packages: pd.map(p => { const d = p.packageDetail || {}; const { tcilHolidayCategoryCollection, ...rest } = d; return { ...p, packageDetail: rest, cats: tcilHolidayCategoryCollection }; }) };
})()`;

const PDP_PROBE = `(() => {
  const el = document.querySelector('.holiday-pdp-page'); if (!el || !el.__vue_app__) return null;
  const st = el.__vue_app__._instance.setupState; const raw = st.packageDetailsResponse;
  if (!raw || (Array.isArray(raw) && !raw.length)) return null;
  const p = JSON.parse(JSON.stringify(Array.isArray(raw) ? raw[0] : raw));
  if (!p || !p.packageDetail || !p.packageDetail.packageId) return null;
  const d = p.packageDetail;
  const policy = { mstPolicy: d.mstPolicy, paymentTerms: d.tcilHolidayPaymentTermsCollection };
  for (const k of ['mstPolicy','tcilHolidayPaymentTermsCollection','tcilHolidayLtPricingCollection','tcilHolidayFlightHubCollection','tcilHolidayFlightSearch','promoCodeList']) delete d[k];
  const strip = (o) => { if (Array.isArray(o)) return o.map(strip); if (o && typeof o === 'object') { const n = {}; for (const [k,v] of Object.entries(o)) { if (k === 'tcilMstCountryStateMapping' && v) { n.stateName = v.stateName; n.countryName = v.tcilMstCountryContinentMapping?.countryName; n.continentName = v.tcilMstCountryContinentMapping?.countryContinentId?.continentName; continue; } if (k === 'country') continue; n[k] = strip(v); } return n; } return o; };
  const crumbs = [...document.querySelectorAll('.breadcrumb a, .breadcrumb li')].map(a => a.innerText.trim()).filter(Boolean);
  return { url: location.href, title: document.title, crumbs, data: strip(p), policy };
})()`;

async function pollFor(tab, probe, ms = 30000) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    await sleep(1000);
    try { const v = await tab.eval(probe); if (v) return v; } catch {}
  }
  return null;
}

function srpJobs() {
  if (process.env.SRP_LIST) {
    const have = new Set(fs.readdirSync(path.join(RAW, 'srp')).map((f) => f.replace(/\.json$/, '')));
    return fs.readFileSync(process.env.SRP_LIST, 'utf8').split('\n').map((l) => l.trim()).filter(Boolean)
      .map((u) => ({ url: u, name: slug(u.replace('https://www.thomascook.in/holidays/', '')) })).filter((j) => !have.has(j.name));
  }
  const files = ['sm-india-srp.txt', 'sm-intl-srp.txt', 'sm-honeymoon-pages.txt'];
  const urls = new Set();
  for (const f of files) for (const l of fs.readFileSync(path.join(RAW, f), 'utf8').split('\n')) if (l.includes('/holidays/')) urls.add(l.trim());
  for (const extra of ['holidays/weekend-getaways-india', 'holidays/unique-holidays', 'holidays/experiential-travel', 'holidays/cruise-tour-packages',
    'holidays/youth-special-tour-packages', 'holidays/india-tour-packages/cordelia-cruise-tour-packages', 'holidays/india-tour-packages/char-dham-tour-packages'])
    urls.add('https://www.thomascook.in/' + extra);
  const have = new Set(fs.readdirSync(path.join(RAW, 'srp')).map((f) => f.replace(/\.json$/, '')));
  return [...urls].map((u) => ({ url: u, name: slug(u.replace('https://www.thomascook.in/holidays/', '')) })).filter((j) => !have.has(j.name));
}

function pdpJobs() {
  const seen = new Map();
  for (const f of fs.readdirSync(path.join(RAW, 'srp'))) {
    const j = JSON.parse(fs.readFileSync(path.join(RAW, 'srp', f), 'utf8'));
    for (const p of j.packages || []) {
      const d = p.packageDetail || {}; if (!d.packageId || seen.has(d.packageId)) continue;
      const base = j.url.split('?')[0].replace(/\/(india|international)-honeymoon-packages.*$|\/honeymoon-packages.*$/, '');
      const listing = /tour-packages/.test(base) ? base : 'https://www.thomascook.in/holidays/' + (d.pkgSubtypeId?.pkgTypeId === 0 ? 'india' : 'international') + '-tour-packages';
      seen.set(d.packageId, { id: d.packageId, url: `${listing}/${slug(d.pdpSeoUrl || d.pkgName)}?pkgId=${d.packageId}&packageClassId=${p.minimumPricePackageClassId ?? 0}&isNewPdp=true` });
    }
  }
  const have = new Set(fs.readdirSync(path.join(RAW, 'pdp')).map((f) => f.replace(/\.json$/, '')));
  // packages that loaded fine but had no detail data (expired) go to the back of the queue
  const skipFile = path.join(RAW, 'pdp-nodata.json');
  const skip = new Set(fs.existsSync(skipFile) ? JSON.parse(fs.readFileSync(skipFile, 'utf8')) : []);
  const jobs = [...seen.values()].filter((j) => !have.has(j.id)).map((j) => ({ ...j, name: j.id }));
  return [...jobs.filter((j) => !skip.has(j.id)), ...jobs.filter((j) => skip.has(j.id))];
}

async function main() {
  fs.mkdirSync(path.join(RAW, 'srp'), { recursive: true });
  fs.mkdirSync(path.join(RAW, 'pdp'), { recursive: true });
  let jobs = PHASE === 'srp' ? srpJobs() : pdpJobs();
  if (LIMIT) jobs = jobs.slice(0, LIMIT);
  console.log(`${PHASE}: ${jobs.length} jobs`);
  const chrome = await launch();
  const tabs = await Promise.all(Array.from({ length: WORKERS }, () => new Tab().open()));
  let done = 0, failed = [], streak = 0;
  let wroteMisc = fs.existsSync(path.join(RAW, 'misc/policy.json'));
  async function worker(tab) {
    while (jobs.length && streak < 4) {
      const job = jobs.shift();
      try {
        await tab.goto(job.url);
        const v = await pollFor(tab, PHASE === 'srp' ? SRP_PROBE : PDP_PROBE, PHASE === 'srp' ? 25000 : 35000);
        if (!v) throw new Error('no data');
        if (PHASE === 'pdp') {
          if (!wroteMisc && v.policy?.mstPolicy?.length) { fs.mkdirSync(path.join(RAW, 'misc'), { recursive: true }); fs.writeFileSync(path.join(RAW, 'misc/policy.json'), JSON.stringify(v.policy)); wroteMisc = true; }
          delete v.policy;
        }
        fs.writeFileSync(path.join(RAW, PHASE, job.name + '.json'), JSON.stringify({ url: job.url, ...v }));
        streak = 0;
      } catch (e) {
        failed.push({ ...job, err: e.message });
        // Did the page itself load? A normal Thomas Cook page without package data = expired package, not a block.
        let pageOk = false;
        try { pageOk = await tab.eval(`(() => { const t = document.title || ''; return !!document.querySelector('header, .header, footer') && t.length > 0 && !/error|not acceptable|denied|forbidden/i.test(t); })()`); } catch {}
        if (pageOk && PHASE === 'pdp') {
          const skipFile = path.join(RAW, 'pdp-nodata.json');
          const skip = new Set(fs.existsSync(skipFile) ? JSON.parse(fs.readFileSync(skipFile, 'utf8')) : []);
          skip.add(job.id); fs.writeFileSync(skipFile, JSON.stringify([...skip]));
        } else {
          streak++;
          if (streak >= 4) console.log('4 blocked/failed page loads in a row - stopping (site may be rate-limiting)');
        }
      }
      done++;
      if (done % 20 === 0) console.log(`${done} done, ${failed.length} failed, ${jobs.length} left`);
      await sleep(DELAY + Math.random() * 2000);
    }
  }
  await Promise.all(tabs.map(worker));
  fs.writeFileSync(path.join(RAW, `failed-${PHASE}.json`), JSON.stringify(failed, null, 1));
  console.log(`finished ${PHASE}: ${done} done, ${failed.length} failed`);
  chrome.kill();
  process.exit(0);
}
main().catch((e) => { console.error(e); process.exit(1); });
