import fs from 'node:fs';
import path from 'node:path';
import { currentUser, can } from '@/lib/auth';
import { db, audit } from '@/lib/db';
import { DATA_DIR } from '@/lib/paths';

export async function GET() {
  const u = await currentUser();
  if (!u || !can(u, 'sync')) return new Response('Unauthorized', { status: 401 });
  const file = path.join(DATA_DIR, 'backup-tmp.db');
  try { fs.rmSync(file, { force: true }); } catch {}
  db().exec(`VACUUM INTO '${file.replace(/'/g, "''")}'`);
  const buf = fs.readFileSync(file);
  fs.rmSync(file, { force: true });
  audit(u, 'download_backup', 'sync');
  return new Response(buf, { headers: { 'Content-Type': 'application/vnd.sqlite3', 'Content-Disposition': `attachment; filename="travel-bellz-admin-${new Date().toISOString().slice(0, 10)}.db"` } });
}
