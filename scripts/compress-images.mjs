// Re-encodes the site photos in public/img (dest, theme, svc) as progressive mozjpeg at quality 78.
// Same 1600px size; typically ~55% smaller with no visible difference. Safe to re-run (skips files it can't shrink).
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
const ROOT = path.resolve(import.meta.dirname, '..');
let before = 0, after = 0;
for (const dir of ['dest', 'theme', 'svc']) {
  const d = path.join(ROOT, 'public/img', dir);
  for (const f of fs.readdirSync(d).filter((x) => x.endsWith('.jpg'))) {
    const p = path.join(d, f); const src = fs.readFileSync(p);
    const out = await sharp(src).rotate().resize({ width: 1600, withoutEnlargement: true }).jpeg({ quality: 78, mozjpeg: true, progressive: true }).toBuffer();
    before += src.length;
    if (out.length < src.length * 0.92) { fs.writeFileSync(p, out); after += out.length; } else after += src.length;
  }
}
console.log(`${(before / 1e6).toFixed(1)} MB → ${(after / 1e6).toFixed(1)} MB`);
