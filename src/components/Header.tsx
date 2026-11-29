'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import Logo from './Logo';
import Icon from './Icon';
import SearchBox, { type SearchItem } from './SearchBox';
import { useStore } from './Store';
import { nav } from '@/lib/site';
import { useSite } from './SiteContext';

type MegaDest = { name: string; slug: string; count: number };
export type MegaData = { india: MegaDest[]; intl: MegaDest[]; regions: MegaDest[] };

const THEMES = [
  ['honeymoon', 'Honeymoon', 'heart'], ['family', 'Family', 'users'], ['pilgrimage', 'Pilgrimage', 'temple'], ['luxury', 'Luxury', 'diamond'],
  ['adventure', 'Adventure', 'mountain'], ['wildlife', 'Wildlife', 'paw'], ['cruise', 'Cruises', 'ship'], ['festive', 'Festive Specials', 'party'],
] as const;

export default function Header({ index, mega }: { index: SearchItem[]; mega: MegaData }) {
  const [open, setOpen] = useState<string | null>(null);
  const [drawer, setDrawer] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const { wish } = useStore();
  const site = useSite();

  useEffect(() => { setOpen(null); setDrawer(false); }, [pathname]);
  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 8);
    h(); window.addEventListener('scroll', h, { passive: true });
    return () => window.removeEventListener('scroll', h);
  }, []);

  return (
    <header className={`sticky top-0 z-50 bg-white transition-shadow ${scrolled ? 'shadow-[0_6px_24px_-12px_rgba(16,24,40,.25)]' : ''}`}>
      {/* utility bar */}
      <div className="hidden border-b border-line bg-brand-800 text-[13px] text-brand-100 md:block">
        <div className="container-x flex h-9 items-center justify-between">
          <p className="flex items-center gap-2"><Icon name="shield" size={14} className="text-sun-400" /> {site.partnerLine} · {site.address}</p>
          <div className="flex items-center gap-5">
            <a href={site.phoneHref} className="flex items-center gap-1.5 hover:text-white"><Icon name="phone" size={14} /> {site.phone}</a>
            <a href={site.wa('Hi Travel Bellz, I would like help planning a trip.')} target="_blank" rel="noopener" className="flex items-center gap-1.5 hover:text-white"><Icon name="whatsapp" size={14} /> WhatsApp</a>
            <Link href="/contact" className="flex items-center gap-1.5 hover:text-white"><Icon name="pin" size={14} /> Visit our office</Link>
          </div>
        </div>
      </div>

      <div className="container-x flex h-[68px] items-center gap-4 lg:gap-6">
        <Logo />
        <nav className="ml-2 hidden items-center lg:flex" aria-label="Main">
          {nav.map((item) => (
            <div key={item.label} className="relative" onMouseEnter={() => item.children && setOpen(item.label)} onMouseLeave={() => setOpen(null)}>
              <Link
                href={item.href}
                className={`flex items-center gap-1 rounded-full px-3.5 py-2 text-[15px] font-medium transition hover:bg-brand-50 hover:text-brand-700 ${pathname.startsWith(item.href) && item.href !== '/' ? 'text-brand-700' : 'text-ink-700'}`}
                aria-expanded={item.children ? open === item.label : undefined}
              >
                {item.label}
                {item.children && <Icon name="chevronDown" size={14} />}
              </Link>
              {item.children && open === item.label && (
                item.label === 'Holidays' ? (
                  <div className="fixed left-0 right-0 top-[104px] z-50 pt-1">
                    <div className="container-x">
                      <div className="grid grid-cols-[230px_1fr_1fr_220px] gap-8 rounded-2xl border border-line bg-white p-6 shadow-lift">
                        <div className="space-y-1 border-r border-line pr-6">
                          {item.children.map((c) => (
                            <Link key={c.href} href={c.href} className="block rounded-xl px-3 py-2.5 hover:bg-brand-50">
                              <span className="block text-sm font-semibold text-ink-900">{c.label}</span>
                              <span className="block text-xs text-ink-500">{c.note}</span>
                            </Link>
                          ))}
                        </div>
                        <MegaCol title="India" all="/holidays/india" items={mega.india} />
                        <MegaCol title="International" all="/holidays/international" items={mega.intl} />
                        <div>
                          <p className="eyebrow mb-3">Travel by theme</p>
                          <div className="grid gap-1">
                            {THEMES.map(([k, l, ic]) => (
                              <Link key={k} href={k === 'honeymoon' ? '/honeymoon' : `/themes/${k}`} className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm text-ink-700 hover:bg-mist hover:text-brand-700">
                                <Icon name={ic} size={16} className="text-brand-500" /> {l}
                              </Link>
                            ))}
                          </div>
                          <Link href="/plan-my-trip" className="mt-4 block rounded-xl bg-sun-50 p-3 text-sm">
                            <span className="font-semibold text-ink-900">Not finding it?</span>
                            <span className="block text-xs text-ink-500">Get a tailor-made plan in 24 hours →</span>
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="absolute left-0 top-full z-50 pt-2">
                    <div className="w-72 rounded-2xl border border-line bg-white p-2 shadow-lift">
                      {item.children.map((c) => (
                        <Link key={c.href} href={c.href} className="block rounded-xl px-3 py-2.5 hover:bg-brand-50">
                          <span className="block text-sm font-semibold text-ink-900">{c.label}</span>
                          <span className="block text-xs text-ink-500">{c.note}</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )
              )}
            </div>
          ))}
        </nav>

        <div className="ml-auto hidden w-[260px] xl:block"><SearchBox index={index} variant="compact" /></div>
        <div className="ml-auto flex items-center gap-2 xl:ml-0">
          <Link href="/wishlist" className="relative grid h-10 w-10 place-items-center rounded-full text-ink-700 hover:bg-mist" aria-label="Wishlist">
            <Icon name="heart" size={20} />
            {wish.length > 0 && <span className="absolute right-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-coral-500 px-1 text-[10px] font-bold text-white">{wish.length}</span>}
          </Link>
          <Link href="/plan-my-trip" className="btn btn-sun hidden sm:inline-flex">Plan My Trip</Link>
          <button className="grid h-10 w-10 place-items-center rounded-full hover:bg-mist lg:hidden" onClick={() => setDrawer(true)} aria-label="Open menu">
            <Icon name="menu" size={22} />
          </button>
        </div>
      </div>

      {/* mobile drawer */}
      {drawer && (
        <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-ink-900/40" onClick={() => setDrawer(false)} />
          <div className="absolute right-0 top-0 flex h-full w-[88%] max-w-sm flex-col overflow-y-auto bg-white">
            <div className="flex items-center justify-between border-b border-line p-4">
              <Logo />
              <button onClick={() => setDrawer(false)} className="grid h-10 w-10 place-items-center rounded-full hover:bg-mist" aria-label="Close menu"><Icon name="x" size={22} /></button>
            </div>
            <div className="p-4"><SearchBox index={index} variant="compact" /></div>
            <nav className="flex-1 px-2" aria-label="Mobile">
              {nav.map((item) => (
                item.children ? (
                  <details key={item.label} className="border-b border-line" open={item.label === 'Holidays'}>
                    <summary className="flex items-center justify-between px-3 py-3.5 text-base font-semibold">{item.label}<Icon name="chevronDown" size={16} /></summary>
                    <div className="pb-2">
                      {item.children.map((c) => (
                        <Link key={c.href} href={c.href} className="block px-5 py-2 text-[15px] text-ink-700">{c.label}</Link>
                      ))}
                    </div>
                  </details>
                ) : (
                  <Link key={item.label} href={item.href} className="block border-b border-line px-3 py-3.5 text-base font-semibold">{item.label}</Link>
                )
              ))}
              <Link href="/wishlist" className="block border-b border-line px-3 py-3.5 text-base font-semibold">Wishlist ({wish.length})</Link>
            </nav>
            <div className="space-y-2 p-4">
              <Link href="/plan-my-trip" className="btn btn-sun w-full">Plan My Trip</Link>
              <a href={site.phoneHref} className="btn btn-ghost w-full"><Icon name="phone" size={16} /> {site.phone}</a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

function MegaCol({ title, all, items }: { title: string; all: string; items: MegaDest[] }) {
  return (
    <div>
      <p className="eyebrow mb-3">{title}</p>
      <div className="grid grid-cols-2 gap-x-4 gap-y-0.5">
        {items.map((d) => (
          <Link key={d.slug} href={`/destinations/${d.slug}`} className="flex items-center justify-between rounded-lg px-2 py-1.5 text-sm text-ink-700 hover:bg-mist hover:text-brand-700">
            <span className="truncate">{d.name}</span>
            {d.count > 0 && <span className="ml-2 text-[11px] text-ink-400">{d.count}</span>}
          </Link>
        ))}
      </div>
      <Link href={all} className="mt-3 inline-flex items-center gap-1 px-2 text-sm font-semibold text-brand-600 hover:gap-2">View all <Icon name="arrow" size={14} /></Link>
    </div>
  );
}
