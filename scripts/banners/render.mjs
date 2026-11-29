// Renders the hero banner artwork in banners.json with headless Chrome (one browser, driven over DevTools).
//   node scripts/banners/render.mjs            → writes public/img/banners/<id>.jpg (desktop) and <id>-m.jpg (mobile)
//   node scripts/banners/render.mjs home-1     → render only the listed ids
//   node scripts/banners/render.mjs --seed     → also (re)loads them into the admin "Hero banners" table
// --seed only replaces banners whose image lives in /img/banners/ — anything uploaded in the admin is left alone.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import sharp from 'sharp';

const ROOT = path.resolve(import.meta.dirname, '../..');
const OUT = path.join(ROOT, 'public/img/banners');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 9334;
const args = process.argv.slice(2);
const seed = args.includes('--seed');
const only = args.filter((a) => !a.startsWith('--'));
const { banners } = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, 'banners.json'), 'utf8'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Static server: /template.html from this folder, /img/* from public/img.
const server = http.createServer((req, res) => {
  const u = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const f = u === '/template.html' ? path.join(import.meta.dirname, 'template.html') : u.startsWith('/img/') ? path.join(ROOT, 'public', path.normalize(u)) : null;
  if (!f || !f.startsWith(ROOT) || !fs.existsSync(f)) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html' : 'image/jpeg' }).end(fs.readFileSync(f));
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${server.address().port}`;

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'tbbanner-'));
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, '--no-first-run',
  '--no-default-browser-check', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
let wsUrl;
for (let i = 0; i < 150 && !wsUrl; i++) { try { wsUrl = (await (await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: 'PUT' })).json()).webSocketDebuggerUrl; } catch { await sleep(200); } }
if (!wsUrl) throw new Error('Chrome did not start');
const ws = new WebSocket(wsUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let seq = 0; const pending = new Map();
ws.onmessage = (e) => { const m = JSON.parse(e.data); const p = pending.get(m.id); if (p) { pending.delete(m.id); m.error ? p.rej(new Error(m.error.message)) : p.res(m.result); } };
const send = (method, params = {}) => new Promise((res, rej) => { const id = ++seq; pending.set(id, { res, rej }); ws.send(JSON.stringify({ id, method, params })); });
await send('Page.enable');

async function shoot(cfg, w, h, file) {
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
  const hash = encodeURIComponent(JSON.stringify({ ...cfg, w, h, root: `${BASE}/img` }));
  await send('Page.navigate', { url: `${BASE}/template.html?${Date.now()}#${hash}` });
  for (let i = 0; i < 100; i++) {
    const r = await send('Runtime.evaluate', { expression: 'window.ready', awaitPromise: true, returnByValue: true }).catch(() => null);
    if (r?.exceptionDetails) throw new Error(`${cfg.id}: ${r.exceptionDetails.exception?.description}`);
    if (r?.result?.value === 'ok') break;
    await sleep(100);
  }
  const { data } = await send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: w, height: h, scale: 1 } });
  await sharp(Buffer.from(data, 'base64')).jpeg({ quality: 84, mozjpeg: true, chromaSubsampling: '4:4:4' }).toFile(file);
}

fs.mkdirSync(OUT, { recursive: true });
try {
  for (const b of banners) {
    if (only.length && !only.includes(b.id)) continue;
    await shoot(b, 1920, b.size === 'lg' ? 720 : 560, path.join(OUT, `${b.id}.jpg`));
    await shoot({ ...b, mobile: true }, 1080, 1080, path.join(OUT, `${b.id}-m.jpg`));
    console.log('✓', b.id);
  }
} finally {
  ws.close(); chrome.kill(); server.close();
  setTimeout(() => fs.rmSync(profile, { recursive: true, force: true }), 500);
}

if (seed) {
  const { DatabaseSync } = await import('node:sqlite');
  const db = new DatabaseSync(path.join(ROOT, 'data/admin.db'));
  db.exec('PRAGMA busy_timeout = 5000');
  db.prepare("DELETE FROM banners WHERE image LIKE '/img/banners/%'").run();
  const ins = db.prepare('INSERT INTO banners(slot, image, mobile_image, title, subtitle, cta_label, cta_link, show_text, active, sort, created_at) VALUES(?,?,?,?,?,?,?,1,1,?,?)');
  const now = new Date().toISOString(), v = `?v=${Date.now().toString(36)}`;
  for (const b of banners) ins.run(b.slot, `/img/banners/${b.id}.jpg${v}`, `/img/banners/${b.id}-m.jpg${v}`, b.title ?? null, b.subtitle ?? null, null, b.link ?? null, b.sort ?? 0, now);
  db.close();
  console.log(`Seeded ${banners.length} banners into data/admin.db`);
}
