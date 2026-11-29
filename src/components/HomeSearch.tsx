'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Icon from './Icon';
import SearchBox, { type SearchItem } from './SearchBox';

const TABS = [
  ['holidays', 'Holidays', 'sun'], ['custom', 'Plan My Trip', 'sparkle'], ['visa', 'Visa', 'passport'], ['forex', 'Forex', 'currency'],
] as const;

export default function HomeSearch({ index, visas }: { index: SearchItem[]; visas: { slug: string; name: string }[] }) {
  const [tab, setTab] = useState<(typeof TABS)[number][0]>('holidays');
  const router = useRouter();
  return (
    <div className="rounded-3xl border border-line bg-white p-3 shadow-lift md:p-4">
      <div className="mb-3 grid grid-cols-4 gap-1 sm:flex" role="tablist">
        {TABS.map(([k, l, ic]) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
            className={`flex shrink-0 flex-col items-center justify-center gap-1 rounded-2xl px-1 py-2 text-[11px] font-semibold leading-tight transition sm:flex-row sm:gap-2 sm:rounded-full sm:px-4 sm:text-sm ${tab === k ? 'bg-brand-600 text-white' : 'text-ink-700 hover:bg-mist'}`}>
            <Icon name={ic} size={16} /> <span className="whitespace-nowrap">{l}</span>
          </button>
        ))}
      </div>
      {tab === 'holidays' && (
        <div>
          <SearchBox index={index} />
          <div className="mt-3 flex flex-wrap items-center gap-2 px-1 text-xs">
            <span className="text-ink-400">Popular:</span>
            {[['Kashmir', '/destinations/jammu-and-kashmir'], ['Kerala', '/destinations/kerala'], ['Dubai', '/destinations/dubai'], ['Bali', '/destinations/bali'], ['Europe', '/destinations/europe'], ['Honeymoon', '/honeymoon'], ['Group tours', '/group-tours']].map(([l, h]) => (
              <Link key={h} href={h} className="chip hover:border-brand-300 hover:text-brand-700">{l}</Link>
            ))}
          </div>
        </div>
      )}
      {tab === 'custom' && (
        <form className="grid gap-2 md:grid-cols-[1.4fr_1fr_1fr_auto]" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); router.push(`/plan-my-trip?to=${encodeURIComponent(String(f.get('to') || ''))}&month=${f.get('month')}&pax=${f.get('pax')}`); }}>
          <input name="to" className="input !py-3.5" placeholder="Where to? e.g. Switzerland, Ladakh" aria-label="Destination" />
          <select name="month" className="input !py-3.5" aria-label="Month" defaultValue="">
            <option value="">Any month</option>
            {['Dec 2026', 'Jan 2027', 'Feb 2027', 'Mar 2027', 'Apr 2027', 'May 2027', 'Jun 2027'].map((m) => <option key={m}>{m}</option>)}
          </select>
          <select name="pax" className="input !py-3.5" aria-label="Travellers" defaultValue="2 adults">
            {['1 adult', '2 adults', '2 adults + kids', 'Family (5+)', 'Group (8+)'].map((m) => <option key={m}>{m}</option>)}
          </select>
          <button className="btn btn-sun !py-3.5">Build my trip <Icon name="arrow" size={16} /></button>
        </form>
      )}
      {tab === 'visa' && (
        <form className="grid gap-2 md:grid-cols-[1fr_auto]" onSubmit={(e) => { e.preventDefault(); const v = new FormData(e.currentTarget).get('c'); router.push(v ? `/visa/${v}` : '/visa'); }}>
          <select name="c" className="input !py-3.5" aria-label="Country" defaultValue="">
            <option value="">Which country are you visiting?</option>
            {visas.map((v) => <option key={v.slug} value={v.slug}>{v.name}</option>)}
          </select>
          <button className="btn btn-primary !py-3.5">Check visa requirements</button>
        </form>
      )}
      {tab === 'forex' && (
        <div className="grid gap-2 md:grid-cols-4">
          {[['Buy currency', '/forex/buy-currency', 'currency'], ['Forex card', '/forex/forex-cards', 'card'], ['Sell currency', '/forex/sell-currency', 'currency'], ['Send money abroad', '/forex/money-transfer', 'globe']].map(([l, h, ic]) => (
            <Link key={h} href={h} className="flex items-center gap-3 rounded-xl border border-line px-4 py-3.5 text-sm font-semibold hover:border-brand-300 hover:bg-brand-50">
              <Icon name={ic} size={18} className="text-brand-600" /> {l}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
