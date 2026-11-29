import fs from 'node:fs';
import path from 'node:path';
import { UPLOAD_DIR } from '@/lib/admin/media';

const MIME: Record<string, string> = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', avif: 'image/avif', gif: 'image/gif', svg: 'image/svg+xml' };

export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  if (!/^[a-z0-9-]+\.(jpg|png|webp|avif|gif|svg)$/.test(file)) return new Response('Not found', { status: 404 });
  const p = path.join(UPLOAD_DIR, file);
  if (!fs.existsSync(p)) return new Response('Not found', { status: 404 });
  const ext = file.split('.').pop()!;
  return new Response(fs.readFileSync(p), { headers: { 'Content-Type': MIME[ext], 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff', ...(ext === 'svg' ? { 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'" } : {}) } });
}
