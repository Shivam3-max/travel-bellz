// Fetches public-domain / CC0 photos from Openverse (no attribution required) for each key in
// data/image-queries.json, resizes them with macOS `sips`, and saves as public/img/<group>/<key>[-n].jpg.
// Credits (source URL + licence) are recorded in data/image-credits.json for the record.
// Usage: node scripts/fetch-images.mjs [maxPerKey]
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '..');
const QUERIES = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/image-queries.json'), 'utf8'));
const CREDITS_FILE = path.join(ROOT, 'data/image-credits.json');
const credits = fs.existsSync(CREDITS_FILE) ? JSON.parse(fs.readFileSync(CREDITS_FILE, 'utf8')) : {};
const MAX = Number(process.argv[2] || 1);
const UA = 'TravelBellzSiteBuild/1.0 (website image collection; public-domain only)';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const BAD = /(map|logo|flag|coat of arms|diagram|chart|poster|stamp|coin|banknote|drawing|painting|engraving|illustration|portrait|interior of|museum exhibit|seal|document|book|text|screenshot|svg)/i;

function wikiThumb(url, w = 1600) {
  const m = url.match(/upload\.wikimedia\.org\/wikipedia\/commons\/(\w)\/(\w\w)\/([^/?#]+)$/);
  if (!m) return url;
  return `https://upload.wikimedia.org/wikipedia/commons/thumb/${m[1]}/${m[2]}/${m[3]}/${w}px-${m[3]}`;
}

async function search(q) {
  // Wikimedia Commons, CC0-licensed photos only (structured-data licence statement)
  const sr = `${q} filetype:bitmap haswbstatement:P275=Q6938433`;
  const u = `https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=30&gsrsearch=${encodeURIComponent(sr)}&prop=imageinfo&iiprop=url|size|extmetadata&iiurlwidth=1600`;
  for (let i = 0; i < 3; i++) {
    let r;
    try { r = await fetch(u, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(20000) }); } catch { await sleep(5000); continue; }
    if (r.status === 429) { await sleep(10000 * (i + 1)); continue; }
    if (!r.ok) return [];
    const d = await r.json();
    const pages = Object.values(d.query?.pages || {}).sort((a, b) => a.index - b.index);
    return pages.map((p) => {
      const ii = p.imageinfo?.[0] || {};
      const m = ii.extmetadata || {};
      return { title: p.title.replace(/^File:/, ''), url: ii.thumburl || ii.url, width: ii.width, height: ii.height,
        source: /unsplash|pexels|pixabay/i.test(p.title) ? 'stocksnap' : 'wikimedia', foreign_landing_url: ii.descriptionurl,
        license: (m.LicenseShortName?.value || 'CC0'), creator: (m.Artist?.value || '').replace(/<[^>]+>/g, '').slice(0, 80) };
    }).filter((x) => x.url && x.width >= 1200 && x.width / x.height >= 1.25 && x.width / x.height <= 2.2 && !BAD.test(x.title) && !/\.(svg|gif|tif)/i.test(x.title) && /cc0|public domain/i.test(x.license));
  }
  return [];
}

async function download(url, dest) {
  const r = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(30000) });
  if (!r.ok) throw new Error('http ' + r.status);
  const buf = Buffer.from(await r.arrayBuffer());
  if (buf.length < 30000) throw new Error('too small');
  const tmp = dest + '.tmp';
  fs.writeFileSync(tmp, buf);
  execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '72', '--resampleWidth', '1600', tmp, '--out', dest], { stdio: 'ignore' });
  fs.rmSync(tmp);
}

let ok = 0, miss = [];
const entries = Object.entries(QUERIES);
async function one([key, cfg]) {
  const group = cfg.group || 'dest';
  const dir = path.join(ROOT, 'public/img', group);
  fs.mkdirSync(dir, { recursive: true });
  const want = cfg.count || MAX;
  const have = [...Array(want).keys()].filter((i) => fs.existsSync(path.join(dir, `${key}${i ? '-' + (i + 1) : ''}.jpg`))).length;
  if (have >= want) return;
  let results = [];
  for (const q of [].concat(cfg.q)) {
    results = results.concat((await search(q + ' unsplash')).filter((x) => /unsplash|pexels|pixabay/i.test(x.title)));
    if (results.length >= want + 2) break;
    results = results.concat(await search(q));
    if (results.length >= want + 4) break;
    await sleep(300);
  }
  // prefer stock-photo sources, then wikimedia
  const rank = (x) => (x.source === 'stocksnap' ? 0 : x.source === 'rawpixel' ? 1 : x.source === 'wikimedia' ? 2 : 3);
  results.sort((a, b) => rank(a) - rank(b));
  const seen = new Set();
  let n = have;
  for (const r of results) {
    if (n >= want) break;
    if (seen.has(r.url)) continue; seen.add(r.url);
    const file = `${key}${n ? '-' + (n + 1) : ''}.jpg`;
    try {
      await download(r.url, path.join(dir, file));
      const [score, bright] = execFileSync('python3', [path.join(ROOT, 'scripts/colorfulness.py'), path.join(dir, file)]).toString().trim().split(' ').map(Number);
      if (score < 26 || bright < 55 || bright > 215) { fs.rmSync(path.join(dir, file)); continue; }
      credits[`${group}/${file}`] = { title: r.title, source: r.foreign_landing_url || r.url, license: r.license, creator: r.creator || '' };
      n++; ok++;
    } catch {}
    await sleep(200);
  }
  if (n < want) miss.push(key);
  fs.writeFileSync(CREDITS_FILE, JSON.stringify(credits, null, 1));
  await sleep(300);
}
await Promise.all([0, 1, 2].map(async () => { while (entries.length) await one(entries.shift()); }));
console.log(`downloaded ${ok}; missing: ${miss.join(', ') || 'none'}`);
