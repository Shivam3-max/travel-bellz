'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Icon from '@/components/Icon';
import Img from '@/components/Img';
import { useStore } from '@/components/Store';
import type { Pkg } from '@/lib/types';
import { useSite } from '@/components/SiteContext';

const inr = (n: number) => (n ? '₹' + n.toLocaleString('en-IN') : 'On request');

export default function SavedList({ mode }: { mode: 'wish' | 'compare' }) {
  const { wish, compare, toggleWish, toggleCompare } = useStore();
  const { wa: waLink } = useSite();
  const items = mode === 'wish' ? wish : compare;
  const [full, setFull] = useState<Pkg[]>([]);
  useEffect(() => {
    if (!items.length) { setFull([]); return; }
    fetch('/api/pkgs?ids=' + items.map((i) => i.id).join(',')).then((r) => r.json()).then(setFull).catch(() => {});
  }, [items]);

  if (!items.length) {
    return (
      <div className="card flex flex-col items-center px-6 py-16 text-center">
        <span className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-50 text-brand-600"><Icon name={mode === 'wish' ? 'heart' : 'compare'} size={26} /></span>
        <p className="mt-4 font-display text-lg font-semibold">{mode === 'wish' ? 'Nothing saved yet' : 'No packages selected'}</p>
        <p className="mt-1 max-w-sm text-sm text-ink-500">{mode === 'wish' ? 'Tap the heart on any package to save it here.' : 'Tick “Compare” on up to three packages to see them side by side.'}</p>
        <Link href="/holidays" className="btn btn-primary mt-6">Browse holidays</Link>
      </div>
    );
  }

  if (mode === 'compare') {
    const rows: [string, (p: Pkg) => React.ReactNode][] = [
      ['Price from', (p) => <b className="font-display text-lg">{inr(p.price)}</b>],
      ['Duration', (p) => `${p.nights}N / ${p.days}D`],
      ['Tour type', (p) => (p.tourType === 'group' ? 'Group tour' : 'Customised')],
      ['Route', (p) => p.cities.map((c) => `${c.nights}N ${c.name}`).join(' → ')],
      ['Rating', (p) => (p.rating ? `★ ${p.rating.toFixed(1)} (${p.reviews.toLocaleString('en-IN')})` : '—')],
      ['Flights', (p) => (p.incl.flights ? 'Included' : p.incl.flightsOptional ? 'Optional' : 'Not included')],
      ['Visa', (p) => (p.incl.visa ? 'Included' : 'Not included')],
      ['Tour manager', (p) => (p.incl.tourManager ? 'Yes' : 'No')],
      ['Hotel classes', (p) => Object.keys(p.classes).map((k) => k[0].toUpperCase() + k.slice(1)).join(', ') || 'Standard'],
      ['Travel months', (p) => p.months.slice(0, 6).join(', ') || 'On request'],
    ];
    return (
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] border-separate border-spacing-0 text-sm">
          <thead>
            <tr>
              <th className="w-40" />
              {full.map((p) => (
                <th key={p.id} className="p-2 text-left align-top font-normal">
                  <div className="card overflow-hidden">
                    <div className="relative aspect-[16/9]"><Img src={p.image} alt={p.name} label={p.cities[0]?.name} /></div>
                    <div className="p-3">
                      <Link href={`/packages/${p.slug}`} className="line-clamp-2 font-semibold hover:text-brand-700">{p.name}</Link>
                      <button onClick={() => toggleCompare(p)} className="mt-2 text-xs text-ink-500 hover:text-coral-500">Remove</button>
                    </div>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([l, f]) => (
              <tr key={l}>
                <td className="border-t border-line px-2 py-3 text-xs font-semibold uppercase tracking-wide text-ink-500">{l}</td>
                {full.map((p) => <td key={p.id} className="border-t border-line px-3 py-3 align-top text-ink-700">{f(p)}</td>)}
              </tr>
            ))}
            <tr><td />{full.map((p) => <td key={p.id} className="px-3 pt-4"><Link href={`/packages/${p.slug}`} className="btn btn-primary w-full !py-2 text-xs">View & enquire</Link></td>)}</tr>
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-500"><b className="text-ink-900">{items.length}</b> saved holidays</p>
        <a href={waLink(`Hi Travel Bellz, please quote these holidays:\n${items.map((i) => `• ${i.name} (${i.id})`).join('\n')}`)} target="_blank" rel="noopener" className="btn btn-wa !py-2 text-sm"><Icon name="whatsapp" size={16} /> Get quotes for all on WhatsApp</a>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((p) => (
          <div key={p.id} className="card overflow-hidden">
            <Link href={`/packages/${p.slug}`} className="block"><div className="relative aspect-[16/9]"><Img src={p.image} alt={p.name} label={p.name} /></div></Link>
            <div className="p-4">
              <Link href={`/packages/${p.slug}`} className="line-clamp-2 font-semibold hover:text-brand-700">{p.name}</Link>
              <p className="mt-1 text-xs text-ink-500">{p.nights}N/{p.nights + 1}D · {p.tourType === 'group' ? 'Group tour' : 'Customised'}</p>
              <div className="mt-3 flex items-center justify-between"><b className="font-display text-lg">{inr(p.price)}</b><button onClick={() => toggleWish(p)} className="text-xs font-medium text-ink-500 hover:text-coral-500">Remove</button></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
