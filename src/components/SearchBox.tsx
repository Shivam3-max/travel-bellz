'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Icon from './Icon';

export type SearchItem = { t: 'dest' | 'theme' | 'page'; label: string; sub: string; href: string; n?: number };

const STATIC: SearchItem[] = [
  { t: 'theme', label: 'Honeymoon packages', sub: 'Theme', href: '/honeymoon' },
  { t: 'theme', label: 'Family holidays', sub: 'Theme', href: '/themes/family' },
  { t: 'theme', label: 'Group tours with tour manager', sub: 'Tour type', href: '/group-tours' },
  { t: 'theme', label: 'Customised private holidays', sub: 'Tour type', href: '/customised-holidays' },
  { t: 'theme', label: 'Pilgrimage & spiritual tours', sub: 'Theme', href: '/themes/pilgrimage' },
  { t: 'theme', label: 'Luxury holidays', sub: 'Theme', href: '/themes/luxury' },
  { t: 'theme', label: 'Adventure trips', sub: 'Theme', href: '/themes/adventure' },
  { t: 'theme', label: 'Wildlife & safari', sub: 'Theme', href: '/themes/wildlife' },
  { t: 'theme', label: 'Cruise holidays', sub: 'Theme', href: '/themes/cruise' },
  { t: 'page', label: 'Visa services', sub: 'Our specialty', href: '/visa' },
  { t: 'page', label: 'Buy forex / forex card', sub: 'Forex', href: '/forex' },
  { t: 'page', label: 'Plan a tailor-made trip', sub: 'Custom', href: '/plan-my-trip' },
  { t: 'page', label: 'Corporate travel & MICE', sub: 'Business', href: '/corporate' },
  { t: 'page', label: 'Deals & offers', sub: 'Offers', href: '/deals' },
];

export default function SearchBox({ index, variant = 'hero', placeholder }: { index: SearchItem[]; variant?: 'hero' | 'compact'; placeholder?: string }) {
  const router = useRouter();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(0);
  const box = useRef<HTMLDivElement>(null);

  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return [...index.slice(0, 6), ...STATIC.slice(0, 4)];
    const all = [...index, ...STATIC];
    const scored = all
      .map((it) => {
        const l = it.label.toLowerCase();
        const score = l.startsWith(s) ? 3 : l.split(/[\s-]/).some((w) => w.startsWith(s)) ? 2 : l.includes(s) || it.sub.toLowerCase().includes(s) ? 1 : 0;
        return { it, score };
      })
      .filter((x) => x.score)
      .sort((a, b) => b.score - a.score || (b.it.n || 0) - (a.it.n || 0));
    return scored.slice(0, 8).map((x) => x.it);
  }, [q, index]);

  useEffect(() => {
    const h = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  const go = (href?: string) => {
    setOpen(false);
    if (href) router.push(href);
    else if (q.trim()) router.push(`/holidays?q=${encodeURIComponent(q.trim())}`);
    else router.push('/holidays');
  };

  const hero = variant === 'hero';
  return (
    <div ref={box} className="relative w-full">
      <form
        onSubmit={(e) => { e.preventDefault(); go(open && results[hi] && q ? results[hi].href : undefined); }}
        className={hero ? 'flex items-center gap-2 rounded-2xl bg-white p-2 shadow-lift ring-1 ring-line' : 'flex items-center gap-2 rounded-full border border-line bg-mist px-3 py-1.5'}
        role="search"
      >
        <Icon name="search" size={hero ? 22 : 17} className={hero ? 'ml-3 text-brand-600' : 'text-ink-400'} />
        <input
          value={q}
          onChange={(e) => { setQ(e.target.value); setOpen(true); setHi(0); }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') { e.preventDefault(); setHi((h) => Math.min(h + 1, results.length - 1)); }
            if (e.key === 'ArrowUp') { e.preventDefault(); setHi((h) => Math.max(h - 1, 0)); }
            if (e.key === 'Escape') setOpen(false);
          }}
          placeholder={placeholder || (hero ? 'Where do you want to go? Try “Bali”, “Kashmir”, “honeymoon”…' : 'Search destinations, themes…')}
          aria-label="Search holidays"
          className={`min-w-0 flex-1 bg-transparent outline-none placeholder:text-ink-400 ${hero ? 'py-3 text-base md:text-lg' : 'py-1 text-sm'}`}
        />
        {hero && <button className="btn btn-primary !px-6 !py-3.5 text-base">Search</button>}
      </form>
      {open && results.length > 0 && (
        <div className={`absolute left-0 right-0 z-50 mt-2 overflow-hidden rounded-2xl border border-line bg-white shadow-lift ${hero ? '' : 'min-w-[320px]'}`}>
          {!q && <div className="px-4 pb-1 pt-3 text-[11px] font-semibold uppercase tracking-wider text-ink-400">Popular right now</div>}
          <ul role="listbox">
            {results.map((r, i) => (
              <li key={r.href + r.label}>
                <button
                  type="button"
                  onMouseEnter={() => setHi(i)}
                  onClick={() => go(r.href)}
                  className={`flex w-full items-center gap-3 px-4 py-2.5 text-left ${i === hi ? 'bg-brand-50' : ''}`}
                >
                  <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${r.t === 'dest' ? 'bg-brand-50 text-brand-600' : 'bg-sun-50 text-sun-700'}`}>
                    <Icon name={r.t === 'dest' ? 'pin' : r.t === 'theme' ? 'sparkle' : 'arrow'} size={15} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-ink-900">{r.label}</span>
                    <span className="block truncate text-xs text-ink-500">{r.sub}</span>
                  </span>
                  {r.n ? <span className="text-xs text-ink-400">{r.n} packages</span> : null}
                </button>
              </li>
            ))}
          </ul>
          {q && (
            <button onClick={() => go()} className="flex w-full items-center gap-2 border-t border-line px-4 py-3 text-left text-sm font-medium text-brand-700 hover:bg-brand-50">
              <Icon name="search" size={15} /> Search all packages for “{q}”
            </button>
          )}
        </div>
      )}
    </div>
  );
}
