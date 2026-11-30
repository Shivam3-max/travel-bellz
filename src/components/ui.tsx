import Link from 'next/link';
import Icon from './Icon';
import Img from './Img';
import type { Dest } from '@/lib/types';
import BannerCarousel from './BannerCarousel';
import { webpSrcSet } from '@/lib/img';
import { getBanners } from '@/lib/content';
import { shortInr } from '@/lib/format';

export function SectionHead({ eyebrow, title, sub, href, cta = 'View all', center = false }: { eyebrow?: string; title: string; sub?: string; href?: string; cta?: string; center?: boolean }) {
  return (
    <div className={`mb-8 flex flex-col gap-3 md:mb-10 ${center ? 'items-center text-center' : 'md:flex-row md:items-end md:justify-between'}`}>
      <div className={center ? 'max-w-2xl' : 'max-w-2xl'}>
        {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
        <h2 className="font-display text-[1.65rem] font-bold leading-tight text-ink-900 md:text-[2.1rem]">{title}</h2>
        {sub && <p className="mt-2.5 text-[15px] leading-relaxed text-ink-500 md:text-base">{sub}</p>}
      </div>
      {href && !center && (
        <Link href={href} className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-brand-600 hover:gap-2.5 hover:text-brand-700">{cta} <Icon name="arrow" size={16} /></Link>
      )}
    </div>
  );
}

export function DestCard({ d, size = 'md' }: { d: Dest; size?: 'md' | 'lg' }) {
  return (
    <Link href={`/destinations/${d.slug}`} className={`group relative block overflow-hidden rounded-2xl ${size === 'lg' ? 'aspect-[4/5]' : 'aspect-[4/5] md:aspect-[3/4]'}`}>
      <Img src={d.image} alt={d.name} label={d.name} className="transition duration-700 group-hover:scale-110" />
      <div className="absolute inset-0 bg-gradient-to-t from-ink-900/80 via-ink-900/10 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-4 text-white">
        <p className="font-display text-lg font-semibold leading-tight md:text-xl">{d.name}</p>
        <p className="mt-1 text-xs text-white/80">{d.count > 0 ? `${d.count} package${d.count === 1 ? '' : 's'}${d.minPrice ? ` · from ${shortInr(d.minPrice)}` : ''}` : 'Explore holidays →'}</p>
      </div>
    </Link>
  );
}

export function Breadcrumbs({ items }: { items: [string, string?][] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-xs text-ink-500">
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map(([label, href], i) => (
          <li key={i} className="flex items-center gap-1.5">
            {i > 0 && <Icon name="chevron" size={12} className="text-ink-300" />}
            {href ? <Link href={href} className="hover:text-brand-700">{label}</Link> : <span className="text-ink-700">{label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Empty slot for Travel Bellz's own hero banner creative. */
export function HeroSlot({ title, sub, eyebrow, children, size = 'lg', note = 'Hero banner slot · 1920 × 720', slot }: { title?: string; sub?: string; eyebrow?: string; children?: React.ReactNode; size?: 'lg' | 'md' | 'sm'; note?: string; slot?: string }) {
  const h = size === 'lg' ? 'min-h-[400px] md:min-h-[470px]' : size === 'md' ? 'min-h-[300px] md:min-h-[340px]' : 'min-h-[220px] md:min-h-[240px]';
  const banners = slot ? getBanners(slot) : [];
  if (banners.length) {
    const list = slot === 'home' ? banners : banners.slice(0, 1);
    return <BannerCarousel banners={list.map((b) => ({ id: b.id, image: b.image, mobile_image: b.mobile_image, image_set: webpSrcSet(b.image), mobile_set: webpSrcSet(b.mobile_image), title: b.title, subtitle: b.subtitle, cta_label: b.cta_label, cta_link: b.cta_link, show_text: b.show_text }))} fallbackTitle={title} fallbackSub={sub} eyebrow={eyebrow} minH={h}>{children}</BannerCarousel>;
  }
  return (
    <section className={`hero-slot relative overflow-hidden ${h}`} aria-label="Hero banner">
      <div className="dot-grid absolute inset-0 opacity-60" />
      <span className="absolute right-4 top-4 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[10.5px] font-medium uppercase tracking-wider text-white/70 backdrop-blur">{note}</span>
      <div className={`container-x relative flex flex-col justify-center py-12 ${h}`}>
        {eyebrow && <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-sun-300">{eyebrow}</p>}
        {title && <h1 className="max-w-3xl font-display text-[2rem] font-bold leading-[1.1] text-white md:text-[3.1rem]">{title}</h1>}
        {sub && <p className="mt-4 max-w-2xl text-base leading-relaxed text-brand-100 md:text-lg">{sub}</p>}
        {children}
      </div>
    </section>
  );
}

export function TrustStrip() {
  const items = [
    ['shield', 'Thomas Cook backed', 'Every package operated by Thomas Cook India'],
    ['pin', 'Local office in Panchkula', 'Meet your planner in person'],
    ['clock', 'Quotes within 24 hours', 'Tailor-made plans, fast'],
    ['passport', 'In-house visa desk', 'Documents checked before filing'],
  ];
  return (
    <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-4">
      {items.map(([ic, t, s]) => (
        <div key={t} className="flex items-start gap-3 bg-white p-4 md:p-5">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600"><Icon name={ic} size={20} /></span>
          <span><span className="block text-sm font-semibold text-ink-900">{t}</span><span className="block text-xs leading-snug text-ink-500">{s}</span></span>
        </div>
      ))}
    </div>
  );
}

export function Empty({ title, sub, children }: { title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <div className="card flex flex-col items-center px-6 py-14 text-center">
      <span className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-50 text-brand-600"><Icon name="search" size={26} /></span>
      <p className="mt-4 font-display text-lg font-semibold">{title}</p>
      {sub && <p className="mt-1 max-w-md text-sm text-ink-500">{sub}</p>}
      {children && <div className="mt-5 flex flex-wrap justify-center gap-2">{children}</div>}
    </div>
  );
}
