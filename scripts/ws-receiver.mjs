// Minimal local WebSocket receiver: browser harvest script sends {kind,name,data} text frames; saved to data/raw/<kind>/<name>.json
import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
const ROOT = path.resolve(import.meta.dirname, '../data/raw');
const srv = http.createServer((req, res) => { res.writeHead(200); res.end('ws only'); });
srv.on('upgrade', (req, sock) => {
  console.log('upgrade from', req.headers.origin);
  const key = req.headers['sec-websocket-key'];
  const accept = crypto.createHash('sha1').update(key + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
  sock.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + accept + '\r\n\r\n');
  let buf = Buffer.alloc(0); let parts = [];
  const send = (txt) => { const p = Buffer.from(txt); const h = p.length < 126 ? Buffer.from([0x81, p.length]) : Buffer.from([0x81, 126, p.length >> 8, p.length & 255]); sock.write(Buffer.concat([h, p])); };
  sock.on('data', (chunk) => {
    buf = Buffer.concat([buf, chunk]);
    while (buf.length >= 2) {
      const fin = buf[0] & 0x80, op = buf[0] & 0x0f; let len = buf[1] & 0x7f, off = 2;
      if (len === 126) { if (buf.length < 4) return; len = buf.readUInt16BE(2); off = 4; }
      else if (len === 127) { if (buf.length < 10) return; len = Number(buf.readBigUInt64BE(2)); off = 10; }
      const masked = buf[1] & 0x80; const mask = masked ? buf.subarray(off, off + 4) : null; if (masked) off += 4;
      if (buf.length < off + len) return;
      const payload = Buffer.from(buf.subarray(off, off + len)); buf = buf.subarray(off + len);
      if (mask) for (let i = 0; i < payload.length; i++) payload[i] ^= mask[i & 3];
      if (op === 8) { sock.end(); return; }
      if (op === 9) continue;
      parts.push(payload);
      if (fin) {
        const msg = Buffer.concat(parts).toString('utf8'); parts = [];
        try {
          const { kind, name, data, id } = JSON.parse(msg);
          if (!['srp', 'pdp', 'misc'].includes(kind)) throw new Error('kind');
          const safe = String(name).replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 120);
          fs.mkdirSync(path.join(ROOT, kind), { recursive: true });
          fs.writeFileSync(path.join(ROOT, kind, safe + '.json'), typeof data === 'string' ? data : JSON.stringify(data));
          send(JSON.stringify({ ack: id, ok: true }));
        } catch (e) { send(JSON.stringify({ ok: false, err: String(e) })); }
      }
    }
  });
  sock.on('error', () => {});
});
srv.listen(3898, '127.0.0.1', () => console.log('ws receiver on 3898'));
