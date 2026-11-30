'use client';
import { useEffect } from 'react';

// Shrinks photos in the browser before any admin form uploads them, so a 6 MB phone photo
// becomes a ~200–400 KB WebP. Works for every <input type="file" accept="image/..."> in the admin
// panel, including ones added later. GIF, SVG and small files are left as they are.
const MAX_SIDE = 2400;      // longest side in px — enough for a 1920 px hero on a sharp screen
const QUALITY = 0.8;
const MIN_BYTES = 300_000;  // smaller files are already fine

async function shrink(file: File): Promise<File> {
  if (!/^image\/(jpeg|png|webp|avif|heic|heif)$/.test(file.type) || file.size < MIN_BYTES) return file;
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const scale = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
    const w = Math.round(bmp.width * scale), h = Math.round(bmp.height * scale);
    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    canvas.getContext('2d')!.drawImage(bmp, 0, 0, w, h);
    bmp.close();
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/webp', QUALITY));
    if (!blob || blob.type !== 'image/webp' || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.webp', { type: 'image/webp', lastModified: Date.now() });
  } catch {
    return file; // unsupported format in this browser — upload the original
  }
}

export default function UploadCompressor() {
  useEffect(() => {
    const busy = new WeakSet<HTMLInputElement>();
    async function onChange(e: Event) {
      const input = e.target as HTMLInputElement;
      if (input.type !== 'file' || !input.files?.length || busy.has(input) || !/image/.test(input.accept)) return;
      if (input.dataset.shrunk === String(input.files.length) + input.files[0].name) return;
      busy.add(input);
      const form = input.form;
      const submits = form ? [...form.querySelectorAll<HTMLButtonElement>('button[type=submit], button:not([type])')] : [];
      submits.forEach((b) => { b.disabled = true; b.dataset.wasLabel = b.textContent || ''; b.textContent = 'Preparing photo…'; });
      try {
        const out = await Promise.all([...input.files].map(shrink));
        const dt = new DataTransfer();
        out.forEach((f) => dt.items.add(f));
        input.files = dt.files;
        input.dataset.shrunk = String(dt.files.length) + dt.files[0].name;
      } finally {
        submits.forEach((b) => { b.disabled = false; b.textContent = b.dataset.wasLabel || b.textContent; });
        busy.delete(input);
      }
    }
    document.addEventListener('change', onChange, true);
    return () => document.removeEventListener('change', onChange, true);
  }, []);
  return null;
}
