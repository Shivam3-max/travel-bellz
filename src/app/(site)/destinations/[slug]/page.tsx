import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Listing from '@/components/Listing';
import Img from '@/components/Img';
import Icon from '@/components/Icon';
import { HeroSlot, Breadcrumbs } from '@/components/ui';
import { getPackages, getDestinations, getDest, type Query, isListed } from '@/lib/data';
import { inr, MONTH_NAMES } from '@/lib/format';
import { getVisas } from '@/lib/content';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const d = getDest((await params).slug);
  if (!d) return {};
  return { title: `${d.name} Tour Packages`, description: d.count ? `${d.count} ${d.name} holiday packages from ${inr(d.minPrice)} per adult — Thomas Cook group tours and customised holidays via Travel Bellz, Panchkula.` : `${d.name} holidays planned by Travel Bellz, Panchkula — Thomas Cook India franchise partner. Group tours, customised and tailor-made trips.` };
}

export default async function DestPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<Query> }) {
  const { slug } = await params;
  const q = await searchParams;
  const d = getDest(slug);
  if (!d) notFound();
  const base = getPackages().filter((p) => p.dest.includes(slug));
  const monthCount: Record<string, number> = {};
  base.forEach((p) => p.months.forEach((m) => (monthCount[m] = (monthCount[m] || 0) + 1)));
  const best = Object.entries(monthCount).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([m]) => MONTH_NAMES[m]);
  const groups = base.filter((p) => p.tourType === 'group').length;
  const children = getDestinations().filter((x) => x.slug !== slug && isListed(x) && (x.parent === d.name || (d.kind !== 'city' && base.some((p) => p.dest.includes(x.slug)) && x.kind === 'city'))).slice(0, 24);
  const visa = d.scope === 'international' ? getVisas().find((v) => v.name.toLowerCase().includes(d.name.toLowerCase()) || v.slug.includes(d.slug)) : undefined;
  const crumbs: [string, string?][] = [['Home', '/'], [d.scope === 'india' ? 'India' : 'International', d.scope === 'india' ? '/holidays/india' : '/holidays/international']];
  if (d.parent && d.kind === 'city') { const par = getDestinations().find((x) => x.name === d.parent); if (par) crumbs.push([par.name, `/destinations/${par.slug}`]); }
  crumbs.push([d.name]);

  return (
    <>
      <HeroSlot slot="destinations" size="md" eyebrow={`${d.kind === 'region' ? 'Region' : d.kind === 'country' ? 'Country' : d.kind === 'state' ? 'India' : d.parent || 'Destination'}`} title={`${d.name} tour packages`} sub={d.count ? `${d.count} hand-picked Thomas Cook holidays${d.minPrice ? ` from ${inr(d.minPrice)} per adult` : ''}.` : `Tell us your dates — our Panchkula planners will build your ${d.name} holiday.`} />
      <div className="container-x py-8">
        <Breadcrumbs items={crumbs} />
        <div className="mt-6 grid gap-5 lg:grid-cols-[1.2fr_1fr]">
          <div className="relative aspect-[16/8] overflow-hidden rounded-3xl"><Img src={d.image} alt={d.name} label={d.name} eager /></div>
          <div className="card grid grid-cols-2 gap-px overflow-hidden bg-line p-0">
            {[
              ['tag', 'Starting from', d.minPrice ? inr(d.minPrice) : 'On request'],
              ['grid', 'Packages', d.count ? `${d.count} holidays` : 'Tailor-made'],
              ['calendar', 'Popular months', best.join(', ') || 'Year-round'],
              ['users', 'Group tours', groups ? `${groups} departures` : 'Customised only'],
            ].map(([ic, l, v]) => (
              <div key={l} className="bg-white p-5">
                <Icon name={ic} size={20} className="text-brand-500" />
                <p className="mt-3 text-xs text-ink-500">{l}</p>
                <p className="font-display text-lg font-semibold">{v}</p>
              </div>
            ))}
            <div className="col-span-2 flex flex-wrap gap-2 bg-white p-5">
              {visa && <Link href={`/visa/${visa.slug}`} className="btn btn-ghost !py-2 text-xs"><Icon name="passport" size={15} /> {visa.name} visa help</Link>}
              {d.scope === 'international' && <Link href="/forex" className="btn btn-ghost !py-2 text-xs"><Icon name="currency" size={15} /> Forex for this trip</Link>}
              <Link href={`/plan-my-trip?to=${encodeURIComponent(d.name)}`} className="btn btn-sun !py-2 text-xs"><Icon name="sparkle" size={15} /> Customise a {d.name} trip</Link>
            </div>
          </div>
        </div>
        {d.intro && <p className="mt-6 max-w-3xl whitespace-pre-line text-[15.5px] leading-relaxed text-ink-700">{d.intro}</p>}
        {children.length > 0 && (
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold">Also in {d.name}:</span>
            {children.map((c) => <Link key={c.slug} href={`/destinations/${c.slug}`} className="chip hover:border-brand-300 hover:text-brand-700">{c.name} {c.count > 0 && <span className="text-ink-400">{c.count}</span>}</Link>)}
          </div>
        )}
        <div className="mt-10"><Listing base={base} query={q} path={`/destinations/${slug}`} hide={d.kind === 'city' || d.kind === 'state' ? ['scope', 'region'] : ['scope']} label={`${d.name} packages`} /></div>
      </div>
    </>
  );
}
