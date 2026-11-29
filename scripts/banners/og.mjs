// Builds public/og.jpg (1200×630) — the preview image shown when the site is shared on WhatsApp, Facebook, LinkedIn etc.
import sharp from 'sharp';
import path from 'node:path';
const ROOT = path.resolve(import.meta.dirname, '../..');
const W = 1200, H = 630;
const bg = await sharp(path.join(ROOT, 'public/img/banners/home-1.jpg')).resize(W, H, { fit: 'cover', position: 'right' }).toBuffer();
const svg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#0e1529" stop-opacity=".92"/><stop offset=".55" stop-color="#0e1529" stop-opacity=".55"/><stop offset="1" stop-color="#0e1529" stop-opacity="0"/></linearGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#g)"/>
  <text x="64" y="120" font-family="Helvetica Neue, Arial" font-weight="700" font-size="22" letter-spacing="4" fill="#ffd60a">TRAVEL BELLZ · PANCHKULA</text>
  <text x="64" y="215" font-family="Helvetica Neue, Arial" font-weight="700" font-size="62" fill="#fff">Holidays, visa</text>
  <text x="64" y="290" font-family="Helvetica Neue, Arial" font-weight="700" font-size="62" fill="#fff">&amp; forex — planned</text>
  <text x="64" y="365" font-family="Helvetica Neue, Arial" font-weight="700" font-size="62" fill="#fff">by people you can meet.</text>
  <text x="64" y="440" font-family="Helvetica Neue, Arial" font-size="26" fill="#dbe7fd">Authorised Thomas Cook India franchise partner</text>
  <rect x="64" y="490" rx="28" width="300" height="56" fill="#ffd60a"/>
  <text x="214" y="527" text-anchor="middle" font-family="Helvetica Neue, Arial" font-weight="700" font-size="24" fill="#14182b">travelbellz.com</text>
</svg>`;
await sharp(bg).composite([{ input: Buffer.from(svg) }]).jpeg({ quality: 85, mozjpeg: true }).toFile(path.join(ROOT, 'public/og.jpg'));
console.log('public/og.jpg written');
