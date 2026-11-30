// Makes responsive WebP copies of every site photo in public/img/{dest,theme,svc,banners}.
// Output: public/img/w/<group>/<name>-<width>-<hash>.webp, plus src/data/generated/img-variants.json,
// which the <Img> component and hero banners read to build srcset. The hash changes when the source photo
// changes, so browsers can cache these files for a year.
//
// Run after adding or replacing photos:  npm run images
// Safe to re-run: unchanged photos are skipped, and copies of deleted/replaced photos are removed.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import sharp from 'sharp';

const ROOT = path.resolve(import.meta.dirname, '..');
const PUB = path.join(ROOT, 'public');
const OUT = path.join(PUB, 'img', 'w');
const MANIFEST = path.join(ROOT, 'src', 'data', 'generated', 'img-variants.json');

// Widths per kind of photo. Cards show ~300-450 css px, page heroes are full width.
const WIDTHS = {
  photo: [480, 960, 1600],
  banner: [960, 1440, 1920],
  bannerMobile: [540, 1080],
};
const QUALITY = 72;

const old = fs.existsSync(MANIFEST) ? JSON.parse(fs.readFileSync(MANIFEST, 'utf8')) : {};
const manifest = {};
const keep = new Set();
let made = 0, skipped = 0, bytesIn = 0, bytesOut = 0;

for (const group of ['dest', 'theme', 'svc', 'banners']) {
  const dir = path.join(PUB, 'img', group);
  if (!fs.existsSync(dir)) continue;
  fs.mkdirSync(path.join(OUT, group), { recursive: true });
  for (const f of fs.readdirSync(dir).filter((x) => /\.(jpe?g|png|webp)$/i.test(x)).sort()) {
    const url = `/img/${group}/${f}`;
    const src = fs.readFileSync(path.join(dir, f));
    const hash = crypto.createHash('sha1').update(src).digest('hex').slice(0, 8);
    const name = f.replace(/\.[^.]+$/, '');
    const kind = group !== 'banners' ? 'photo' : name.endsWith('-m') ? 'bannerMobile' : 'banner';
    const meta = await sharp(src).metadata();
    const srcW = meta.autoOrient?.width ?? meta.width;
    let widths = WIDTHS[kind].filter((w) => w <= srcW);
    if (!widths.length) widths = [srcW];

    const prev = old[url];
    const files = widths.map((w) => `${group}/${name}-${w}-${hash}.webp`);
    if (prev && prev.hash === hash && files.every((p) => fs.existsSync(path.join(OUT, p)))) {
      manifest[url] = prev; files.forEach((p) => keep.add(p)); skipped++; continue;
    }
    const entry = { hash, w: [] };
    for (const w of widths) {
      const out = await sharp(src).rotate().resize({ width: w, withoutEnlargement: true }).webp({ quality: QUALITY, effort: 5 }).toBuffer();
      const p = `${group}/${name}-${w}-${hash}.webp`;
      fs.writeFileSync(path.join(OUT, p), out);
      keep.add(p); entry.w.push(w); bytesOut += out.length;
    }
    bytesIn += src.length; manifest[url] = entry; made++;
  }
}

// remove copies whose source photo was deleted or replaced
let removed = 0;
for (const group of fs.existsSync(OUT) ? fs.readdirSync(OUT) : []) {
  for (const f of fs.readdirSync(path.join(OUT, group))) {
    if (!keep.has(`${group}/${f}`)) { fs.rmSync(path.join(OUT, group, f)); removed++; }
  }
}

fs.mkdirSync(path.dirname(MANIFEST), { recursive: true });
fs.writeFileSync(MANIFEST, JSON.stringify(manifest) + '\n');
console.log(`images: ${made} processed, ${skipped} unchanged, ${removed} stale copies removed`);
if (made) console.log(`  ${(bytesIn / 1e6).toFixed(1)} MB of originals → ${(bytesOut / 1e6).toFixed(1)} MB of WebP (all widths)`);
