import Link from 'next/link';
import Icon from './Icon';
import Img from './Img';
import { WishButton, CompareToggle } from './PkgActions';
import type { Pkg } from '@/lib/types';
import { inr, nd, kfmt, routeLine } from '@/lib/format';

const discount = (p: Pkg) => (p.strike > p.price && p.price ? Math.round((1 - p.price / p.strike) * 100) : 0);

export const mini = (p: Pkg) => ({ id: p.id, slug: p.slug, name: p.name, price: p.price, nights: p.nights, image: p.image, tourType: p.tourType });

export default function PackageCard({ p, layout = 'grid' }: { p: Pkg; layout?: 'grid' | 'row' }) {
  const off = discount(p);
  const route = routeLine(p.cities);
  const incl = [
    p.incl.flights ? ['plane', 'Flights'] : p.incl.flightsOptional ? ['plane', 'Flights optional'] : null,
    ['hotel', 'Hotels'], ['camera', 'Sightseeing'], ['meal', 'Meals'],
    p.incl.transfers ? ['car', 'Transfers'] : null,
    p.incl.visa ? ['passport', 'Visa'] : null,
    p.incl.tourManager ? ['user', 'Tour Manager'] : null,
  ].filter(Boolean) as [string, string][];

  return (
    <Link href={`/packages/${p.slug}`} className={`card card-hover group flex overflow-hidden ${layout === 'row' ? 'flex-col md:flex-row' : 'flex-col'}`}>
      <div className={`relative shrink-0 overflow-hidden ${layout === 'row' ? 'aspect-[16/10] md:aspect-auto md:w-[300px]' : 'aspect-[16/10]'}`}>
        <Img src={p.image} group="dest" alt={p.name} className="transition duration-500 group-hover:scale-105" label={p.cities[0]?.name || p.state || p.country} />
        <div className="absolute inset-x-0 top-0 flex items-start justify-between p-3">
          <div className="flex flex-wrap gap-1.5">
            <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${p.tourType === 'group' ? 'bg-brand-600 text-white' : 'bg-white/95 text-brand-800'}`}>
              {p.tourType === 'group' ? 'Group Tour' : 'Customised'}
            </span>
            {p.badge && <span className="rounded-full bg-sun-400 px-2.5 py-1 text-[11px] font-semibold text-ink-900">{p.badge}</span>}
          </div>
          <WishButton p={mini(p)} />
        </div>
        {off >= 5 && <span className="absolute bottom-3 left-3 rounded-md bg-coral-500 px-2 py-1 text-[11px] font-bold text-white">{off}% OFF</span>}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1.5 flex items-center gap-2 text-xs text-ink-500">
          <span className="rounded-md bg-mist px-1.5 py-0.5 font-semibold text-ink-700">{nd(p.nights)}</span>
          {p.rating > 0 && (
            <span className="flex items-center gap-1"><Icon name="star" size={13} className="text-sun-500" /><b className="text-ink-700">{p.rating.toFixed(1)}</b> ({kfmt(p.reviews)})</span>
          )}
        </div>
        <h3 className="line-clamp-2 font-display text-[1.02rem] font-semibold leading-snug text-ink-900 group-hover:text-brand-700">{p.name}</h3>
        <p className="mt-1.5 line-clamp-2 text-[13px] text-ink-500">
          {route.map((c, i) => <span key={i}>{i > 0 && <span className="mx-1 text-ink-300">→</span>}{c.nights ? `${c.nights}N ` : ''}{c.name}</span>)}
        </p>
        <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1.5">
          {incl.slice(0, layout === 'row' ? 7 : 5).map(([ic, l]) => (
            <span key={l} className="flex items-center gap-1 text-[11.5px] text-ink-500"><Icon name={ic} size={13} className="text-brand-500" />{l}</span>
          ))}
        </div>
        {p.offer && <p className="mt-3 line-clamp-1 rounded-lg bg-sun-50 px-2.5 py-1.5 text-[12px] font-medium text-sun-700"><Icon name="tag" size={12} className="mr-1 inline" />{p.offer}</p>}
        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <div>
            {p.strike > p.price && <p className="text-xs text-ink-400 line-through">{inr(p.strike)}</p>}
            <p className="font-display text-xl font-bold text-ink-900">{inr(p.price)}</p>
            <p className="text-[11px] text-ink-500">{p.price ? 'per adult · starting price' : 'ask for the latest price'}</p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <CompareToggle p={mini(p)} />
            <span className="btn btn-primary !px-4 !py-2 text-xs">View Details</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
