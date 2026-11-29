import Link from 'next/link';
import Listing from '@/components/Listing';
import { HeroSlot, Breadcrumbs, SectionHead, DestCard } from '@/components/ui';
import { getPackages, getDestinations, type Query, isListed } from '@/lib/data';

export default function RegionHub({ scope, q }: { scope: 'india' | 'international'; q: Query }) {
  const base = getPackages().filter((p) => p.scope === scope);
  const india = scope === 'india';
  const top = getDestinations().filter((d) => d.scope === scope && (india ? d.kind === 'state' : d.kind === 'country') && isListed(d));
  const regions = india ? [] : getDestinations().filter((d) => d.scope === 'international' && d.kind === 'region' && isListed(d));
  const cities = getDestinations().filter((d) => d.scope === scope && d.kind === 'city' && isListed(d, 2)).slice(0, 40);
  return (
    <>
      <HeroSlot slot={scope} size="md" eyebrow={india ? 'India holidays' : 'International holidays'}
        title={india ? 'Discover India, one great trip at a time' : 'The world, planned from Panchkula'}
        sub={india ? 'Kashmir, Kerala, Rajasthan, the North-East and beyond — group tours and private holidays.' : 'Dubai, Bali, Europe, Singapore and 80+ countries — with visa and forex handled in-house.'} />
      <div className="container-x py-8">
        <Breadcrumbs items={[['Home', '/'], ['Holidays', '/holidays'], [india ? 'India' : 'International']]} />
        {regions.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-2">
            {regions.map((r) => <Link key={r.slug} href={`/destinations/${r.slug}`} className="chip hover:border-brand-300 hover:text-brand-700">{r.name} {r.count > 0 && <span className="text-ink-400">{r.count}</span>}</Link>)}
          </div>
        )}
        <section className="pt-10">
          <SectionHead eyebrow={india ? 'By state' : 'By country'} title={india ? 'Where in India?' : 'Where in the world?'} />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {top.slice(0, 18).map((d) => <DestCard key={d.slug} d={d} />)}
          </div>
          {top.length > 18 && (
            <div className="mt-5 flex flex-wrap gap-2">
              {top.slice(18).map((d) => <Link key={d.slug} href={`/destinations/${d.slug}`} className="chip hover:border-brand-300 hover:text-brand-700">{d.name} {d.count > 0 && <span className="text-ink-400">{d.count}</span>}</Link>)}
            </div>
          )}
        </section>
        {cities.length > 0 && (
          <section className="pt-10">
            <p className="mb-3 text-sm font-semibold">Popular cities & places</p>
            <div className="flex flex-wrap gap-2">
              {cities.map((d) => <Link key={d.slug} href={`/destinations/${d.slug}`} className="chip hover:border-brand-300 hover:text-brand-700">{d.name}</Link>)}
            </div>
          </section>
        )}
        <section className="pt-12" id="packages">
          <SectionHead eyebrow="All packages" title={india ? 'India holiday packages' : 'International holiday packages'} />
          <Listing base={base} query={q} path={india ? '/holidays/india' : '/holidays/international'} hide={['scope']} />
        </section>
      </div>
    </>
  );
}
