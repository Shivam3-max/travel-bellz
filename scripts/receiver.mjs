// Local-only receiver: the harvest script running in the browser POSTs JSON here.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
const ROOT = path.resolve(import.meta.dirname, '../data/raw');
const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Allow-Private-Network': 'true',
};
http.createServer((req, res) => {
  if (req.method === 'OPTIONS') { res.writeHead(204, cors); return res.end(); }
  const u = new URL(req.url, 'http://x');
  if (req.method === 'GET' && u.pathname === '/have') {
    const kind = u.searchParams.get('kind');
    const files = fs.readdirSync(path.join(ROOT, kind)).map(f => f.replace(/\.json$/, ''));
    res.writeHead(200, { ...cors, 'Content-Type': 'application/json' });
    return res.end(JSON.stringify(files));
  }
  if (req.method === 'GET' && u.pathname === '/sink.html') {
    res.writeHead(200, { ...cors, 'Content-Type': 'text/html' });
    return res.end(fs.readFileSync(path.join(import.meta.dirname, 'sink.html')));
  }
  if (req.method !== 'POST') { res.writeHead(404, cors); return res.end(); }
  const kind = u.searchParams.get('kind');
  const name = (u.searchParams.get('name') || 'x').replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 120);
  if (!['srp', 'pdp', 'misc'].includes(kind)) { res.writeHead(400, cors); return res.end(); }
  let body = '';
  req.on('data', c => (body += c));
  req.on('end', () => {
    fs.mkdirSync(path.join(ROOT, kind), { recursive: true });
    fs.writeFileSync(path.join(ROOT, kind, name + '.json'), body);
    res.writeHead(200, cors); res.end('ok');
  });
}).listen(3899, '127.0.0.1', () => console.log('receiver on 3899'));
