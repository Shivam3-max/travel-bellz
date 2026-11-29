import Link from 'next/link';
import Listing from './Listing';
import Icon from './Icon';
import Img from './Img';
import { HeroSlot, Breadcrumbs, DestCard } from './ui';
import { getDestinations, type Query } from '@/lib/data';
import type { Pkg } from '@/lib/types';

export default function Landing({ slot, eyebrow, title, sub, intro, points, image, imageGroup = 'theme', base, q, path, crumb, hide = [], extra, split }: {
  slot?: string; eyebrow: string; title: string; sub: string; intro: string; points: string[]; image: string; imageGroup?: 'theme' | 'dest' | 'svc';
  base: Pkg[]; q: Query; path: string; crumb: string; hide?: string[]; extra?: React.ReactNode; split?: boolean;
}) {
  const destCount: Record<string, number> = {};
  base.forEach((p) => p.dest.forEach((d) => (destCount[d] = (destCount[d] || 0) + 1)));
  const topDest = getDestinations().filter((d) => destCount[d.slug] && d.kind !== 'region').sort((a, b) => destCount[b.slug] - destCount[a.slug]).slice(0, 6).map((d) => ({ ...d, count: destCount[d.slug] }));
  const india = topDest.filter((d) => d.scope === 'india');
  const intl = topDest.filter((d) => d.scope === 'international');
  return (
    <>
      <HeroSlot slot={slot} size="md" eyebrow={eyebrow} title={title} sub={sub} />
      <div className="container-x py-8">
        <Breadcrumbs items={[['Home', '/'], ['Holidays', '/holidays'], [crumb]]} />
        <div className="mt-6 grid items-center gap-6 lg:grid-cols-[1fr_1.1fr]">
          <div className="relative aspect-[16/10] overflow-hidden rounded-3xl"><Img src={image} group={imageGroup} alt={title} label={crumb} eager /></div>
          <div>
            <p className="text-[15.5px] leading-relaxed text-ink-700">{intro}</p>
            <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
              {points.map((x) => <li key={x} className="flex items-start gap-2.5 text-sm"><span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-600"><Icon name="check" size={12} strokeWidth={2.6} /></span>{x}</li>)}
            </ul>
            <div className="mt-6 flex flex-wrap gap-3">
              {base.length > 0 ? <a href="#packages" className="btn btn-primary">See {base.length} packages</a> : <Link href="/plan-my-trip" className="btn btn-primary">Plan this trip with us</Link>}
              <Link href="/plan-my-trip" className="btn btn-ghost">Tailor-make instead</Link>
            </div>
          </div>
        </div>
        {extra}
        {split && (india.length > 0 || intl.length > 0) ? (
          <div className="mt-12 grid gap-8 md:grid-cols-2">
            {[['In India', india], ['Abroad', intl]].map(([l, ds]) => (ds as typeof topDest).length > 0 && (
              <div key={l as string}>
                <p className="mb-3 font-display text-lg font-semibold">{l as string}</p>
                <div className="grid grid-cols-3 gap-3">{(ds as typeof topDest).slice(0, 3).map((d) => <DestCard key={d.slug} d={d} />)}</div>
              </div>
            ))}
          </div>
        ) : topDest.length > 0 && (
          <div className="mt-12">
            <p className="mb-3 font-display text-lg font-semibold">Top destinations</p>
            <div className="grid grid-cols-3 gap-3 md:grid-cols-6">{topDest.map((d) => <DestCard key={d.slug} d={d} />)}</div>
          </div>
        )}
        <section id="packages" className="scroll-mt-32 pt-12"><Listing base={base} query={q} path={path} hide={hide} /></section>
      </div>
    </>
  );
}
