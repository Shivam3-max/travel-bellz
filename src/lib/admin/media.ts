import 'server-only';
import fs from 'node:fs';
import path from 'node:path';
import { DATA_DIR } from '../paths';
import crypto from 'node:crypto';
import { run, now, all } from '../db';

export const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');
const TYPES: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/avif': 'avif', 'image/gif': 'gif', 'image/svg+xml': 'svg' };
export const MAX_BYTES = 8 * 1024 * 1024;

/** Saves an uploaded image and returns its public URL, or null when no file was chosen. Throws on invalid files. */
export async function saveUpload(file: FormDataEntryValue | null, userId?: number, alt = ''): Promise<string | null> {
  if (!file || typeof file === 'string' || !file.size) return null;
  const ext = TYPES[file.type];
  if (!ext) throw new Error('Only JPG, PNG, WebP, AVIF, GIF or SVG images are allowed.');
  if (file.size > MAX_BYTES) throw new Error('Image is larger than 8 MB.');
  const buf = Buffer.from(await file.arrayBuffer());
  if (ext === 'svg' && /<script|on\w+=|javascript:/i.test(buf.toString('utf8'))) throw new Error('SVG contains scripts and was rejected.');
  const base = file.name.toLowerCase().replace(/\.[a-z0-9]+$/, '').replace(/[^a-z0-9]+/g, '-').slice(0, 40) || 'image';
  const name = `${base}-${crypto.randomBytes(4).toString('hex')}.${ext}`;
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  fs.writeFileSync(path.join(UPLOAD_DIR, name), buf);
  run('INSERT INTO media(file, original, mime, size, alt, created_at, user_id) VALUES(?,?,?,?,?,?,?)', name, file.name.slice(0, 200), file.type, file.size, alt, now(), userId ?? null);
  return `/api/media/${name}`;
}

export const listMedia = () => all<{ id: number; file: string; original: string; mime: string; size: number; alt: string; created_at: string }>('SELECT * FROM media ORDER BY id DESC');
