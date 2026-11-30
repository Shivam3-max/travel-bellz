import Link from 'next/link';
import Icon from '@/components/Icon';
import Img from '@/components/Img';
import HomeSearch from '@/components/HomeSearch';
import PackageCard from '@/components/PackageCard';
import Converter from '@/components/Converter';
import EnquiryForm from '@/components/EnquiryForm';
import type { Pkg } from '@/lib/types';
import { SectionHead, DestCard, HeroSlot, TrustStrip } from '@/components/ui';
import { getPackages, deals, topDestinations, searchIndex, sortPkgs, featuredPackages } from '@/lib/data';
import { THEMES } from '@/data/themes';
import { getVisas, getRates, getSettings, getTestimonials } from '@/lib/content';
import { publicSite } from '@/lib/content';
import { waHref } from '@/lib/site';

export default function Home() {
  const site = publicSite();
  const waLink = (t: string) => waHref(site.whatsapp, t);
  const india = topDestinations('india', ['state', 'city'], 8);
  const intl = topDestinations('international', ['country', 'city'], 8);
  const dealList = deals().slice(0, 8);
  const groups = sortPkgs(getPackages().filter((p) => p.tourType === 'group'), 'popular').slice(0, 4);
  const intlPop = sortPkgs(getPackages().filter((p) => p.scope === 'international'), 'popular').slice(0, 4);
  const domPop = sortPkgs(getPackages().filter((p) => p.scope === 'india'), 'popular').slice(0, 4);
  const count = (f: (p: Pkg) => boolean) => getPackages().filter(f).length;

  const quick = [
    ['India Holidays', '/holidays/india', 'mountain', count((p) => p.scope === 'india') ? `${count((p) => p.scope === 'india')} packages` : 'Hills, beaches & heritage'],
    ['International', '/holidays/international', 'globe', count((p) => p.scope === 'international') ? `${count((p) => p.scope === 'international')} packages` : '80+ countries'],
    ['Group Tours', '/group-tours', 'users', 'With tour manager'],
    ['Customised', '/customised-holidays', 'sliders', 'Private & flexible'],
    ['Honeymoon', '/honeymoon', 'heart', 'Couple specials'],
    ['Visa', '/visa', 'passport', 'Our specialty'],
    ['Forex', '/forex', 'currency', 'Cash & cards'],
    ['Corporate & MICE', '/corporate', 'briefcase', 'Business travel'],
  ];

  return (
    <>
      <HeroSlot slot="home" size="lg" />

      {/* Search panel overlapping the banner */}
      <div className="container-x relative z-10 -mt-24 md:-mt-28">
        <HomeSearch index={searchIndex()} visas={getVisas().map((v) => ({ slug: v.slug, name: v.name }))} />
      </div>

      {/* Quick links */}
      <section className="container-x pt-10">
        <div className="grid grid-cols-4 gap-2 md:grid-cols-8 md:gap-3">
          {quick.map(([l, h, ic, s]) => (
            <Link key={h} href={h} className="group flex flex-col items-center gap-2 rounded-2xl p-2 text-center transition hover:bg-mist md:p-3">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-600 transition group-hover:bg-brand-600 group-hover:text-white md:h-14 md:w-14"><Icon name={ic} size={24} /></span>
              <span className="text-[12px] font-semibold leading-tight text-ink-900 md:text-sm">{l}</span>
              <span className="hidden text-[11px] text-ink-500 md:block">{s}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="container-x pt-10"><TrustStrip /></section>

      {/* India destinations */}
      <section className="section container-x">
        <SectionHead eyebrow="Incredible India" title="Trending India destinations" sub="Hand-picked Thomas Cook itineraries across the hills, beaches and heritage of India." href="/holidays/india" cta="All India holidays" />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
          {india.map((d) => <DestCard key={d.slug} d={d} />)}
        </div>
      </section>

      {/* Two ways */}
      <section className="bg-mist">
        <div className="section container-x">
          <SectionHead center eyebrow="Two ways to travel" title="Pick a ready-made package, or have one made for you" sub="Every Thomas Cook package is available exactly as published. Want it different? We tailor it." />
          <div className="grid gap-5 md:grid-cols-2">
            <div className="card relative overflow-hidden p-7 md:p-9">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-600 text-white"><Icon name="grid" size={22} /></span>
              <h3 className="mt-5 font-display text-2xl font-bold">Ready-made packages</h3>
              <p className="mt-2 text-ink-500">Tested itineraries with fixed inclusions and transparent starting prices.</p>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <Link href="/group-tours" className="rounded-2xl border border-line p-4 hover:border-brand-300 hover:bg-brand-50">
                  <p className="font-semibold">Group Tours</p>
                  <p className="mt-1 text-xs text-ink-500">Fixed departures, tour manager, all-inclusive — great for families & first-timers.</p>
                  <p className="mt-3 text-xs font-semibold text-brand-600">{count((p) => p.tourType === 'group') || 'Explore'} {count((p) => p.tourType === 'group') ? 'tours ' : ''}→</p>
                </Link>
                <Link href="/customised-holidays" className="rounded-2xl border border-line p-4 hover:border-brand-300 hover:bg-brand-50">
                  <p className="font-semibold">Customised Tours</p>
                  <p className="mt-1 text-xs text-ink-500">Private holidays on your dates, with your choice of hotel class.</p>
                  <p className="mt-3 text-xs font-semibold text-brand-600">{count((p) => p.tourType === 'customised') || 'Explore'} {count((p) => p.tourType === 'customised') ? 'holidays ' : ''}→</p>
                </Link>
              </div>
            </div>
            <div className="relative overflow-hidden rounded-[var(--radius-card)] bg-brand-800 p-7 text-white md:p-9">
              <div className="dot-grid absolute inset-0 opacity-50" />
              <div className="relative">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-sun-400 text-ink-900"><Icon name="sparkle" size={22} /></span>
                <h3 className="mt-5 font-display text-2xl font-bold">Tailor-made trips</h3>
                <p className="mt-2 text-brand-100">Tell us where, when and how you like to travel. A Panchkula planner sends a day-by-day plan with prices within 24 hours.</p>
                <ul className="mt-5 grid gap-2 text-sm text-brand-100 sm:grid-cols-2">
                  {['Any destination, any duration', 'Your hotel class & room type', 'Visa, forex & insurance bundled', 'Air tickets arranged on request'].map((x) => <li key={x} className="flex items-center gap-2"><Icon name="check" size={16} className="text-sun-400" />{x}</li>)}
                </ul>
                <Link href="/plan-my-trip" className="btn btn-sun mt-7">Plan my trip <Icon name="arrow" size={16} /></Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* International */}
      <section className="section container-x">
        <SectionHead eyebrow="Explore the world" title="Popular international destinations" sub="From weekend escapes to Dubai to grand tours of Europe." href="/holidays/international" cta="All international holidays" />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
          {intl.map((d) => <DestCard key={d.slug} d={d} />)}
        </div>
      </section>

      {/* Featured by Travel Bellz (picked in admin) */}
      {featuredPackages().length > 0 && (
        <section className="section container-x">
          <SectionHead eyebrow="Handpicked by our planners" title="Travel Bellz recommends" sub="Holidays our Panchkula team is recommending right now." href="/holidays" cta="Browse all" />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{featuredPackages().slice(0, 8).map((p) => <PackageCard key={p.id} p={p} />)}</div>
        </section>
      )}

      {/* Deals */}
      {dealList.length > 0 && (
        <section className="bg-gradient-to-b from-sun-50 to-white">
          <div className="section container-x">
            <SectionHead eyebrow="Live offers" title="Deals worth packing for" sub="Current discounts on Thomas Cook packages — prices update regularly." href="/deals" cta="All deals" />
            <div className="-mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-4 no-scrollbar md:mx-0 md:grid md:grid-cols-4 md:overflow-visible md:px-0">
              {dealList.slice(0, 4).map((p) => <div key={p.id} className="w-[290px] shrink-0 snap-start md:w-auto"><PackageCard p={p} /></div>)}
            </div>
          </div>
        </section>
      )}

      {/* Themes */}
      <section className="section container-x">
        <SectionHead eyebrow="Travel by theme" title="What kind of trip are you dreaming of?" />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          {THEMES.slice(0, 8).map((t, i) => (
            <Link key={t.key} href={t.key === 'honeymoon' ? '/honeymoon' : `/themes/${t.key}`} className={`group relative overflow-hidden rounded-2xl ${i === 0 ? 'md:col-span-2 md:row-span-2 aspect-square md:aspect-auto' : 'aspect-[4/3]'}`}>
              <Img src={t.image} group="theme" alt={t.title} label={t.label} className="transition duration-700 group-hover:scale-110" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink-900/75 to-transparent" />
              <div className="absolute bottom-0 p-4 text-white">
                <Icon name={t.icon} size={20} className="mb-1.5 text-sun-300" />
                <p className={`font-display font-semibold ${i === 0 ? 'text-2xl' : 'text-lg'}`}>{t.label}</p>
                {i === 0 && <p className="mt-1 max-w-sm text-sm text-white/80">{t.sub}</p>}
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Most loved packages — only once packages exist */}
      {(intlPop.length > 0 || domPop.length > 0) && (
      <section className="bg-mist">
        <div className="section container-x">
          <SectionHead eyebrow="Most booked" title="Holidays travellers love" sub="The most-reviewed Thomas Cook packages right now." href="/holidays" cta="Browse all packages" />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {(intlPop.length ? [...intlPop.slice(0, 2), ...domPop.slice(0, 2)] : domPop).map((p) => <PackageCard key={p.id} p={p} />)}
          </div>
          {groups.length > 0 && (
            <>
              <div className="mb-6 mt-14 flex items-end justify-between">
                <div>
                  <p className="eyebrow mb-2">Group tours</p>
                  <h3 className="font-display text-2xl font-bold">Travel together, worry less</h3>
                  <p className="mt-1 text-sm text-ink-500">Fixed departures with a tour manager, Indian meals and everything arranged.</p>
                </div>
                <Link href="/group-tours" className="hidden items-center gap-1.5 text-sm font-semibold text-brand-600 md:flex">All group tours <Icon name="arrow" size={16} /></Link>
              </div>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{groups.map((p) => <PackageCard key={p.id} p={p} />)}</div>
            </>
          )}
        </div>
      </section>
      )}

      {/* Visa band */}
      <section className="section container-x">
        <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <p className="eyebrow mb-2">Our specialty</p>
            <h2 className="font-display text-[1.9rem] font-bold leading-tight md:text-[2.3rem]">Visa, handled by people who do it every day</h2>
            <p className="mt-4 text-ink-500">Our in-house visa desk checks every document before it is filed — so you are not caught out at the embassy. Tourist, business, student and family-visit visas for 30+ countries.</p>
            <ul className="mt-6 space-y-3">
              {['Document checklist made for your profile', 'Form filling, appointments & biometrics guidance', 'Cover letters & itinerary documents prepared', 'Status tracking until your passport is back'].map((x) => (
                <li key={x} className="flex items-start gap-3 text-[15px]"><span className="mt-0.5 grid h-6 w-6 place-items-center rounded-full bg-green-50 text-green-600"><Icon name="check" size={14} strokeWidth={2.5} /></span>{x}</li>
              ))}
            </ul>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/visa" className="btn btn-primary">Explore visa services</Link>
              <a href={waLink('Hi Travel Bellz, I need help with a visa.')} target="_blank" rel="noopener" className="btn btn-ghost"><Icon name="whatsapp" size={16} /> Ask on WhatsApp</a>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {getVisas().filter((v) => v.popular).slice(0, 9).map((v) => (
              <Link key={v.slug} href={`/visa/${v.slug}`} className="card card-hover group overflow-hidden">
                <div className="aspect-[16/10] overflow-hidden"><Img src={v.image} alt={v.name} label={v.name} className="transition duration-500 group-hover:scale-105" /></div>
                <div className="p-3">
                  <p className="text-sm font-semibold">{v.name}</p>
                  <p className="text-[11px] text-ink-500">{v.mode.split('·')[0]}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Forex band */}
      <section className="relative overflow-hidden bg-brand-800 text-white">
        <div className="dot-grid absolute inset-0 opacity-40" />
        <div className="section container-x relative grid items-center gap-10 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-sun-300">Foreign exchange</p>
            <h2 className="font-display text-[1.9rem] font-bold leading-tight md:text-[2.3rem]">Forex without the airport counter rates</h2>
            <p className="mt-4 text-brand-100">Buy currency, get a multi-currency forex card, sell leftover notes or send money abroad for fees and family — all through Thomas Cook’s forex network.</p>
            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              {[['Buy currency', '/forex/buy-currency', 'currency'], ['Forex cards', '/forex/forex-cards', 'card'], ['Sell currency', '/forex/sell-currency', 'currency'], ['Send money abroad', '/forex/money-transfer', 'globe']].map(([l, h, ic]) => (
                <Link key={h} href={h} className="flex items-center gap-3 rounded-xl bg-white/10 px-4 py-3.5 font-semibold ring-1 ring-white/15 transition hover:bg-white/20">
                  <Icon name={ic} size={18} className="text-sun-300" /> {l} <Icon name="arrow" size={15} className="ml-auto opacity-60" />
                </Link>
              ))}
            </div>
          </div>
          <Converter dark rates={getRates()} updated={getSettings().forexUpdated} />
        </div>
      </section>

      {/* Corporate */}
      <section className="section container-x">
        <div className="grid overflow-hidden rounded-3xl border border-line md:grid-cols-2">
          <div className="relative min-h-[260px]"><Img src="corporate" group="svc" alt="Corporate travel" label="Corporate travel" sizes="(min-width: 1024px) 520px, 90vw" /></div>
          <div className="p-7 md:p-10">
            <p className="eyebrow mb-2">For businesses</p>
            <h2 className="font-display text-2xl font-bold md:text-3xl">Corporate travel & MICE</h2>
            <p className="mt-3 text-ink-500">Business travel management, offsites, dealer & incentive trips, conferences and exhibitions — with consolidated billing and a single point of contact.</p>
            <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
              {['Meetings & offsites', 'Incentive trips', 'Conferences', 'Events & exhibitions', 'Staff visas & forex', 'GST-ready invoicing'].map((x) => <span key={x} className="flex items-center gap-2"><Icon name="check" size={15} className="text-brand-600" />{x}</span>)}
            </div>
            <Link href="/corporate" className="btn btn-primary mt-7">Talk to our corporate desk</Link>
          </div>
        </div>
      </section>

      {/* Testimonials (added in admin) */}
      {getTestimonials(true).length > 0 && (
        <section className="section container-x">
          <SectionHead center eyebrow="Traveller stories" title="What our travellers say" />
          <div className="grid gap-5 md:grid-cols-3">
            {getTestimonials(true).slice(0, 6).map((t) => (
              <figure key={t.id} className="card p-6">
                <p className="text-sun-500" aria-label={`${t.rating} out of 5`}>{'★'.repeat(t.rating)}</p>
                <blockquote className="mt-3 text-[15px] leading-relaxed text-ink-700">“{t.text}”</blockquote>
                <figcaption className="mt-5 flex items-center gap-3">
                  <span className="h-10 w-10 overflow-hidden rounded-full bg-brand-50">{t.photo ? <Img src={t.photo} alt={t.name} sizes="48px" /> : <span className="grid h-full w-full place-items-center font-semibold text-brand-700">{t.name[0]}</span>}</span>
                  <span><span className="block text-sm font-semibold">{t.name}</span><span className="block text-xs text-ink-500">{[t.location, t.trip].filter(Boolean).join(' · ')}</span></span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* How it works + enquiry */}
      <section className="bg-mist">
        <div className="section container-x grid gap-10 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <SectionHead eyebrow="How it works" title="From first call to welcome home" />
            <ol className="grid gap-4 sm:grid-cols-2">
              {[
                ['Tell us your plan', 'Pick a package or share your idea — online, on WhatsApp or at our Panchkula office.'],
                ['Get a clear quote', 'Itinerary, hotel options and a full price breakup — no hidden extras.'],
                ['We handle the paperwork', 'Booking, visa, forex and insurance, all coordinated by one planner.'],
                ['Travel with backup', 'Thomas Cook’s on-ground network plus your planner, a WhatsApp away.'],
              ].map(([t, s], i) => (
                <li key={t} className="card p-5">
                  <span className="font-display text-3xl font-bold text-brand-200">0{i + 1}</span>
                  <p className="mt-2 font-semibold">{t}</p>
                  <p className="mt-1 text-sm text-ink-500">{s}</p>
                </li>
              ))}
            </ol>
            <div className="mt-6 flex flex-wrap items-center gap-4 rounded-2xl bg-white p-5 ring-1 ring-line">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-sun-50 text-sun-700"><Icon name="pin" size={22} /></span>
              <div className="flex-1">
                <p className="font-semibold">Visit Travel Bellz in Panchkula</p>
                <p className="text-sm text-ink-500">{site.address} · {site.hours}</p>
              </div>
              <Link href="/contact" className="btn btn-ghost">Get directions</Link>
            </div>
          </div>
          <div className="card p-6 md:p-8">
            <EnquiryForm title="Talk to a travel planner" sub="Share a few details — we’ll call you back with ideas and prices." />
          </div>
        </div>
      </section>
    </>
  );
}
