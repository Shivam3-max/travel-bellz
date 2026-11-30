import variants from '@/data/generated/img-variants.json';

type Entry = { hash: string; w: number[] };
const V = variants as Record<string, Entry>;

/** WebP srcset for a photo in public/img (made by `npm run images`), or undefined when there are no copies yet. */
export function webpSrcSet(url: string | null | undefined): string | undefined {
  if (!url) return undefined;
  const e = V[url.split('?')[0]];
  if (!e) return undefined;
  const m = url.match(/^\/img\/([^/]+)\/(.+)\.[a-z]+$/i);
  if (!m) return undefined;
  return e.w.map((w) => `/img/w/${m[1]}/${m[2]}-${w}-${e.hash}.webp ${w}w`).join(', ');
}

/** Default `sizes`: cards in a 1–4 column grid, or a full-width hero. */
export const SIZES_CARD = '(min-width: 1024px) 320px, (min-width: 640px) 45vw, 90vw';
export const SIZES_FULL = '100vw';
