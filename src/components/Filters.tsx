'use client';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { useState, useTransition } from 'react';
import Icon from './Icon';
import type { Facets } from '@/lib/types';

const LABELS: Record<string, Record<string, string>> = {
  scope: { india: 'India', international: 'International' },
  type: { group: 'Group Tours', customised: 'Customised Tours' },
  theme: { honeymoon: 'Honeymoon', family: 'Family', luxury: 'Luxury', pilgrimage: 'Pilgrimage', adventure: 'Adventure', wildlife: 'Wildlife', youth: 'Youth & Friends', festive: 'Festive', winter: 'Winter', cruise: 'Cruise', seniors: 'Seniors' },
  dur: { '1-3': 'Up to 3 nights', '4-6': '4–6 nights', '7-9': '7–9 nights', '10-14': '10–14 nights', '15+': '15+ nights' },
  budget: { u25: 'Under ₹25k', '25-50': '₹25k – 50k', '50-100': '₹50k – 1L', '100-200': '₹1L – 2L', '200+': 'Above ₹2L' },
  incl: { flights: 'Flights included', visa: 'Visa included', tourManager: 'Tour manager', transfers: 'Transfers' },
};
const MONTH_L: Record<string, string> = { JAN: 'Jan', FEB: 'Feb', MAR: 'Mar', APR: 'Apr', MAY: 'May', JUN: 'Jun', JUL: 'Jul', AUG: 'Aug', SEP: 'Sep', OCT: 'Oct', NOV: 'Nov', DEC: 'Dec' };

export function useQueryNav() {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const [pending, start] = useTransition();
  const set = (key: string, value: string | null, multi = false) => {
    const p = new URLSearchParams(sp.toString());
    p.delete('page');
    if (multi && value) {
      const cur = new Set((p.get(key) || '').split(',').filter(Boolean));
      if (cur.has(value)) cur.delete(value); else cur.add(value);
      if (cur.size) p.set(key, [...cur].join(',')); else p.delete(key);
    } else if (value === null || value === '' || p.get(key) === value) p.delete(key);
    else p.set(key, value);
    start(() => router.push(`${pathname}${p.toString() ? '?' + p.toString() : ''}`, { scroll: false }));
  };
  const has = (key: string, v: string) => (sp.get(key) || '').split(',').includes(v);
  return { set, has, sp, pending, clear: () => start(() => router.push(pathname, { scroll: false })) };
}

export default function Filters({ facets, hide = [], total }: { facets: Facets; hide?: string[]; total: number }) {
  const { set, has, sp, pending, clear } = useQueryNav();
  const [mobile, setMobile] = useState(false);
  const [hubOpen, setHubOpen] = useState(false);
  const activeCount = ['scope', 'type', 'theme', 'dur', 'budget', 'month', 'incl', 'hub', 'region', 'deal'].reduce((n, k) => n + (sp.get(k) ? sp.get(k)!.split(',').length : 0), 0);

  const Group = ({ k, title, rows, multi = true, labels }: { k: string; title: string; rows: { value: string; count: number }[]; multi?: boolean; labels?: Record<string, string> }) => {
    if (hide.includes(k) || !rows.some((r) => r.count)) return null;
    return (
      <fieldset className="border-b border-line py-4">
        <legend className="mb-2.5 text-[13px] font-semibold text-ink-900">{title}</legend>
        <div className="space-y-1.5">
          {rows.filter((r) => r.count || has(k, r.value)).map((r) => (
            <label key={r.value} className="flex cursor-pointer items-center gap-2.5 rounded-md py-0.5 text-sm text-ink-700 hover:text-brand-700">
              <input type={multi ? 'checkbox' : 'radio'} name={k} checked={has(k, r.value)} onChange={() => set(k, r.value, multi)} className="h-4 w-4 accent-brand-600" />
              <span className="flex-1">{(labels || LABELS[k] || {})[r.value] || r.value}</span>
              <span className="text-xs text-ink-400">{r.count}</span>
            </label>
          ))}
        </div>
      </fieldset>
    );
  };

  const body = (
    <div>
      <div className="flex items-center justify-between pb-2">
        <p className="flex items-center gap-2 font-display font-semibold"><Icon name="sliders" size={17} /> Filters {activeCount > 0 && <span className="rounded-full bg-brand-600 px-2 text-xs text-white">{activeCount}</span>}</p>
        {activeCount > 0 && <button onClick={clear} className="text-xs font-semibold text-brand-600 hover:underline">Clear all</button>}
      </div>
      <label className="mt-2 flex cursor-pointer items-center gap-2.5 rounded-xl bg-sun-50 px-3 py-2.5 text-sm font-medium">
        <input type="checkbox" checked={sp.get('deal') === '1'} onChange={() => set('deal', '1')} className="h-4 w-4 accent-brand-600" />
        <Icon name="tag" size={15} className="text-sun-700" /> Deals & discounts only
      </label>
      <Group k="scope" title="Holiday type" rows={facets.scope} multi={false} />
      <Group k="type" title="Tour type" rows={facets.type} multi={false} />
      {!hide.includes('region') && facets.region.length > 1 && <Group k="region" title="Region" rows={facets.region} multi={false} labels={Object.fromEntries(facets.region.map((r) => [r.value, r.value]))} />}
      <Group k="budget" title="Budget (per adult)" rows={facets.budget} />
      <Group k="dur" title="Duration" rows={facets.dur} />
      <Group k="theme" title="Theme" rows={facets.theme} />
      {!hide.includes('month') && (
        <fieldset className="border-b border-line py-4">
          <legend className="mb-2.5 text-[13px] font-semibold text-ink-900">Month of travel</legend>
          <div className="grid grid-cols-4 gap-1.5">
            {facets.month.map((m) => (
              <button key={m.value} type="button" disabled={!m.count && !has('month', m.value)} onClick={() => set('month', m.value, true)}
                className={`rounded-lg border py-1.5 text-xs font-medium transition disabled:opacity-35 ${has('month', m.value) ? 'border-brand-600 bg-brand-600 text-white' : 'border-line hover:border-brand-300'}`}>
                {MONTH_L[m.value]}
              </button>
            ))}
          </div>
        </fieldset>
      )}
      <Group k="incl" title="Must include" rows={facets.incl} />
      {facets.hubs.length > 0 && (
        <fieldset className="py-4">
          <legend className="mb-2.5 text-[13px] font-semibold text-ink-900">Departure city</legend>
          <div className="flex flex-wrap gap-1.5">
            {['Chandigarh', 'Delhi', ...facets.hubs.map((h) => h.value).filter((h) => !['Chandigarh', 'Delhi'].includes(h))].filter((h) => facets.hubs.some((x) => x.value === h)).slice(0, hubOpen ? 60 : 8).map((h) => (
              <button key={h} type="button" onClick={() => set('hub', h)} className={`chip ${sp.get('hub') === h ? 'chip-active' : 'hover:border-brand-300'}`}>{h}</button>
            ))}
            {facets.hubs.length > 8 && <button type="button" onClick={() => setHubOpen(!hubOpen)} className="chip text-brand-600">{hubOpen ? 'Less' : `+${facets.hubs.length - 8} more`}</button>}
          </div>
        </fieldset>
      )}
    </div>
  );

  return (
    <>
      <aside className={`hidden lg:block ${pending ? 'opacity-60' : ''}`}>
        <div className="card sticky top-[120px] max-h-[calc(100vh-140px)] overflow-y-auto p-5">{body}</div>
      </aside>
      <button onClick={() => setMobile(true)} className="btn btn-ghost fixed bottom-20 left-1/2 z-30 -translate-x-1/2 shadow-lift lg:hidden">
        <Icon name="filter" size={16} /> Filters {activeCount > 0 && `(${activeCount})`}
      </button>
      {mobile && (
        <div className="fixed inset-0 z-[70] lg:hidden" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-ink-900/40" onClick={() => setMobile(false)} />
          <div className="absolute inset-x-0 bottom-0 flex max-h-[88vh] flex-col rounded-t-3xl bg-white">
            <div className="flex-1 overflow-y-auto p-5">{body}</div>
            <div className="border-t border-line p-4"><button onClick={() => setMobile(false)} className="btn btn-primary w-full">Show {total} packages</button></div>
          </div>
        </div>
      )}
    </>
  );
}

export function SortBar({ total, label }: { total: number; label?: string }) {
  const { set, sp } = useQueryNav();
  const active = ['scope', 'type', 'theme', 'dur', 'budget', 'month', 'incl', 'hub', 'region', 'deal', 'q'].flatMap((k) =>
    (sp.get(k) || '').split(',').filter(Boolean).map((v) => ({ k, v, l: k === 'q' ? `“${v}”` : k === 'deal' ? 'Deals only' : (LABELS[k]?.[v] || MONTH_L[v] || v) })));
  return (
    <div className="mb-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-500"><b className="font-display text-lg text-ink-900">{total}</b> {label || 'holiday packages'}</p>
        <label className="flex items-center gap-2 text-sm text-ink-500">Sort by
          <select value={sp.get('sort') || ''} onChange={(e) => set('sort', e.target.value || null)} className="input !w-auto !rounded-full !py-2 text-sm font-medium text-ink-900">
            <option value="">Most popular</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
            <option value="duration">Duration: short to long</option>
            <option value="rating">Top rated</option>
            <option value="discount">Biggest discount</option>
          </select>
        </label>
      </div>
      {active.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {active.map((a) => (
            <button key={a.k + a.v} onClick={() => set(a.k, a.v, !['scope', 'type', 'hub', 'region', 'deal', 'q'].includes(a.k))} className="chip chip-active !pr-2">
              {a.l} <Icon name="x" size={12} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
