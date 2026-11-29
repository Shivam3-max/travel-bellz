'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';

type B = { id: number; image: string; mobile_image: string | null; title: string | null; subtitle: string | null; cta_label: string | null; cta_link: string | null; show_text: number };

/** Uploaded hero banner(s). Rotates every 6 s when there are several; pauses on hover; respects reduced motion. */
export default function BannerCarousel({ banners, fallbackTitle, fallbackSub, eyebrow, minH, children }: { banners: B[]; fallbackTitle?: string; fallbackSub?: string; eyebrow?: string; minH: string; children?: React.ReactNode }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (banners.length < 2 || paused || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => setI((x) => (x + 1) % banners.length), 6000);
    return () => clearInterval(t);
  }, [banners.length, paused]);
  return (
    <section className={`relative overflow-hidden bg-brand-900 ${minH}`} aria-roledescription="carousel" aria-label="Featured" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      {banners.map((b, n) => {
        const title = b.title || fallbackTitle; const sub = b.subtitle || (b.title ? '' : fallbackSub);
        return (
          <div key={b.id} className={`absolute inset-0 transition-opacity duration-700 ${n === i ? 'opacity-100' : 'pointer-events-none opacity-0'}`} aria-hidden={n !== i}>
            <picture className="absolute inset-0 block">
              {b.mobile_image && <source media="(max-width: 767px)" srcSet={b.mobile_image} />}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={b.image} alt={b.title || ''} className="h-full w-full object-cover" loading={n === 0 ? 'eager' : 'lazy'} />
            </picture>
            {/* The whole banner is the link — no button */}
            {b.cta_link && <Link href={b.cta_link} className="absolute inset-0 z-[1]" aria-label={b.cta_label || b.title || 'Open'} tabIndex={n === i ? 0 : -1} />}
            {b.show_text ? (
              <>
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-ink-900/70 via-ink-900/30 to-transparent" />
                <div className={`container-x pointer-events-none relative z-[2] flex flex-col justify-center py-12 ${children ? 'pb-36 md:pb-40' : ''} ${minH}`}>
                  {eyebrow && <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-sun-300">{eyebrow}</p>}
                  {title && (n === 0 ? <h1 className="max-w-2xl font-display text-[2rem] font-bold leading-[1.1] text-white drop-shadow-[0_2px_12px_rgba(0,0,0,.35)] md:text-[3.1rem]">{title}</h1> : <p className="max-w-2xl font-display text-[2rem] font-bold leading-[1.1] text-white drop-shadow-[0_2px_12px_rgba(0,0,0,.35)] md:text-[3.1rem]">{title}</p>)}
                  {sub && <p className="mt-4 max-w-xl text-base leading-relaxed text-white/90 md:text-lg">{sub}</p>}
                </div>
              </>
            ) : null}
          </div>
        );
      })}
      {children && <div className={`container-x pointer-events-none relative z-[3] ${minH}`}><div className="pointer-events-auto">{children}</div></div>}
      {banners.length > 1 && (
        <div className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 gap-2">
          {banners.map((b, n) => <button key={b.id} onClick={() => setI(n)} aria-label={`Show banner ${n + 1}`} className={`h-2 rounded-full transition-all ${n === i ? 'w-6 bg-white' : 'w-2 bg-white/50'}`} />)}
        </div>
      )}
    </section>
  );
}
