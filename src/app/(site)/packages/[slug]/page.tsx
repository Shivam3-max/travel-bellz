import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Icon from '@/components/Icon';
import Img from '@/components/Img';
import PriceBox from '@/components/PriceBox';
import PackageCard, { mini } from '@/components/PackageCard';
import { WishButton, ShareButton } from '@/components/PkgActions';
import { Breadcrumbs, SectionHead } from '@/components/ui';
import { getPackage, getDetail, similar, getDestinations } from '@/lib/data';
import { inr, nd, kfmt, routeLine, CLASS_LABEL, MONTH_NAMES, THEME_LABEL } from '@/lib/format';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = getPackage((await params).slug);
  if (!p) return {};
  return { title: `${p.name} — ${nd(p.nights)} ${p.tourType === 'group' ? 'Group Tour' : 'Holiday Package'}`, description: `${p.name}: ${routeLine(p.cities).map((c) => `${c.nights}N ${c.name}`).join(', ')}. From ${inr(p.price)} per adult. Book with Travel Bellz, Thomas Cook partner in Panchkula.` };
}

const CAT_ICON: Record<string, string> = { hotels: 'hotel', sightseeing: 'camera', meal: 'meal', transfer: 'car', visa: 'passport', flight: 'plane', insurance: 'shield' };
const CAT_LABEL: Record<string, string> = { hotels: 'Hotels', sightseeing: 'Sightseeing', meal: 'Meals', transfer: 'Transfers', visa: 'Visa', flight: 'Flights', insurance: 'Insurance' };

export default async function PackagePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getPackage(slug);
  if (!p) notFound();
  const det = getDetail(p.id);
  const route = routeLine(p.cities);
  const classes = (['standard', 'value', 'premium'] as const).filter((k) => p.classes[k]).map((k) => ({ key: k, label: CLASS_LABEL[k], ...p.classes[k]! }));
  if (!classes.length) classes.push({ key: 'standard', label: 'Standard', price: p.price, strike: p.strike });
  const firstClass = classes[0].key;
  const cats = det?.inclusionsByClass?.[firstClass] || det?.inclusionsByClass?.standard || Object.values(det?.inclusionsByClass || {})[0] || {};
  const includes = det?.includes?.[firstClass] || Object.values(det?.includes || {})[0] || [];
  const excludes = det?.excludes?.[firstClass] || Object.values(det?.excludes || {})[0] || [];
  const itinerary = det?.itinerary || [];
  const sim = similar(p, 4);
  const destLinks = p.dest.map((s) => getDestinations().find((d) => d.slug === s)).filter(Boolean).slice(0, 6);
  // the package's own photo and gallery come first, then destination photos fill any gaps
  const imgs = [...new Set([p.custom ? p.image : '', ...(p.gallery || []), ...p.dest.map((s) => getDestinations().find((d) => d.slug === s)?.image)].filter(Boolean))] as string[];
  const sights = det?.sightseeing || [];
  const hotelClasses = Object.entries(det?.hotels || {}).filter(([, h]) => h.length);
  const tabs = [['overview', 'Overview'], sights.length ? ['highlights', 'Highlights'] : null, itinerary.length ? ['itinerary', 'Itinerary'] : null, hotelClasses.length ? ['hotels', 'Hotels'] : null, ['inclusions', 'Inclusions'], det?.thingsToNote?.length ? ['notes', 'Things to note'] : null, p.hubs.length ? ['departures', 'Departure cities'] : null].filter(Boolean) as [string, string][];

  const facts = [
    ['clock', 'Duration', `${p.nights} Nights / ${p.days} Days`],
    ['users', 'Tour type', p.tourType === 'group' ? 'Group tour · fixed departures' : 'Customised · private'],
    ['calendar', 'Travel months', p.months.length ? p.months.slice(0, 6).map((m) => MONTH_NAMES[m]).join(', ') + (p.months.length > 6 ? '…' : '') : 'On request'],
    ['plane', 'Flights', p.incl.flights ? 'Included' : p.incl.flightsOptional ? 'Optional — add on request' : 'Not included'],
  ];

  return (
    <div className="pb-10">
      {/* Gallery */}
      <div className="container-x pt-5">
        <Breadcrumbs items={[['Home', '/'], [p.scope === 'india' ? 'India' : 'International', p.scope === 'india' ? '/holidays/india' : '/holidays/international'], ...(destLinks[0] ? [[destLinks[0]!.name, `/destinations/${destLinks[0]!.slug}`] as [string, string]] : []), [p.name]]} />
        <div className="mt-4 grid h-[260px] gap-2 overflow-hidden rounded-3xl md:h-[400px] md:grid-cols-[2fr_1fr]">
          <div className="relative overflow-hidden"><Img src={imgs[0] || p.image} alt={p.name} label={route[0]?.name} eager /></div>
          <div className="hidden grid-rows-2 gap-2 md:grid">
            <div className="relative overflow-hidden"><Img src={imgs[1] || ''} alt={route[1]?.name || p.name} label={route[1]?.name || route[0]?.name} /></div>
            <div className="relative overflow-hidden"><Img src={imgs[2] || ''} alt={route[2]?.name || p.name} label={route[2]?.name || p.country} /></div>
          </div>
        </div>
      </div>

      <div className="container-x mt-6 grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="min-w-0">
          {/* Title */}
          <div className="flex flex-wrap items-center gap-2">
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${p.tourType === 'group' ? 'bg-brand-600 text-white' : 'bg-brand-50 text-brand-800'}`}>{p.tourType === 'group' ? 'Group Tour' : 'Customised Holiday'}</span>
            <span className="rounded-full bg-mist px-3 py-1 text-xs font-semibold">{nd(p.nights)}</span>
            {p.badge && <span className="rounded-full bg-sun-400 px-3 py-1 text-xs font-semibold">{p.badge}</span>}
            {p.themes.slice(0, 3).map((t) => <Link key={t} href={t === 'honeymoon' ? '/honeymoon' : `/themes/${t}`} className="rounded-full border border-line px-3 py-1 text-xs text-ink-700 hover:border-brand-300">{THEME_LABEL[t] || t}</Link>)}
          </div>
          <h1 className="mt-3 font-display text-[1.75rem] font-bold leading-tight md:text-[2.3rem]">{p.name}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-ink-500">
            {p.rating > 0 && <span className="flex items-center gap-1.5"><Icon name="star" size={16} className="text-sun-500" /><b className="text-ink-900">{p.rating.toFixed(1)}</b> · {kfmt(p.reviews)} travellers</span>}
            <span className="flex items-center gap-1.5"><Icon name="pin" size={15} /> {p.scope === 'india' ? p.state || 'India' : p.countries.join(', ')}</span>
            <span className="text-xs text-ink-400">Package code {p.id}</span>
            <span className="ml-auto flex items-center gap-2"><WishButton p={mini(p)} className="!h-9 !w-9 border border-line" /><ShareButton title={p.name} /></span>
          </div>

          {/* Route timeline */}
          <div className="mt-6 overflow-x-auto rounded-2xl border border-line bg-mist p-4 no-scrollbar">
            <div className="flex min-w-max items-center gap-2 text-sm">
              <Icon name="route" size={18} className="text-brand-600" />
              {route.map((c, i) => (
                <span key={i} className="flex items-center gap-2">
                  {i > 0 && <span className="h-px w-6 bg-brand-300" />}
                  <span className="rounded-full bg-white px-3 py-1.5 font-medium shadow-sm ring-1 ring-line">{c.nights ? <b className="text-brand-700">{c.nights}N</b> : null} {c.name}</span>
                </span>
              ))}
            </div>
          </div>

          {/* Section tabs */}
          <nav className="sticky top-[68px] z-20 -mx-4 mt-6 flex gap-1 overflow-x-auto border-b border-line bg-white px-4 no-scrollbar md:top-[104px]">
            {tabs.map(([id, l]) => <a key={id} href={`#${id}`} className="shrink-0 border-b-2 border-transparent px-3 py-3 text-sm font-semibold text-ink-500 hover:border-brand-600 hover:text-brand-700">{l}</a>)}
          </nav>

          {/* Overview */}
          <section id="overview" className="scroll-mt-40 pt-8">
            <div className="grid gap-3 sm:grid-cols-2">
              {facts.map(([ic, l, v]) => (
                <div key={l} className="flex items-start gap-3 rounded-2xl border border-line p-4">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600"><Icon name={ic} size={19} /></span>
                  <span><span className="block text-xs text-ink-500">{l}</span><span className="block text-sm font-semibold">{v}</span></span>
                </div>
              ))}
            </div>
            {p.highlight && <p className="mt-5 rounded-2xl bg-sun-50 p-4 text-sm text-ink-700"><Icon name="sparkle" size={15} className="mr-1.5 inline text-sun-700" />{p.highlight}</p>}
            {p.offer && <p className="mt-3 rounded-2xl bg-coral-50 p-4 text-sm font-medium text-ink-900"><Icon name="tag" size={15} className="mr-1.5 inline text-coral-500" />Offer: {p.offer}</p>}
            {Object.keys(cats).length > 0 && (
              <div className="mt-6">
                <h2 className="font-display text-xl font-semibold">What this holiday covers</h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {Object.entries(cats).filter(([, v]) => v.items.length).map(([k, v]) => (
                    <div key={k} className="rounded-2xl border border-line p-4">
                      <p className="flex items-center gap-2 text-sm font-semibold">
                        <Icon name={CAT_ICON[k] || 'check'} size={17} className={v.included ? 'text-brand-600' : 'text-ink-300'} />
                        {CAT_LABEL[k] || k} {!v.included && <span className="rounded bg-mist px-1.5 py-0.5 text-[10px] font-medium text-ink-500">Not included</span>}
                      </p>
                      <ul className="mt-2 space-y-1.5 text-[13px] leading-relaxed text-ink-700">
                        {v.items.slice(0, 6).map((it, i) => <li key={i} className="flex gap-2"><span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-ink-300" />{it}</li>)}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Highlights */}
          {sights.length > 0 && (
            <section id="highlights" className="scroll-mt-40 pt-12">
              <h2 className="font-display text-2xl font-semibold">Trip highlights</h2>
              <p className="mt-1 text-sm text-ink-500">{sights.length} sights and experiences on this itinerary.</p>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {sights.slice(0, 8).map((x) => (
                  <div key={x.name} className="flex gap-3 rounded-2xl border border-line p-4">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-sun-50 text-sun-700"><Icon name="camera" size={18} /></span>
                    <span>
                      <span className="block text-sm font-semibold">{x.name}{x.city ? <span className="font-normal text-ink-500"> · {x.city}</span> : null}</span>
                      {x.about && <span className="mt-0.5 line-clamp-2 block text-[13px] leading-relaxed text-ink-500">{x.about}</span>}
                    </span>
                  </div>
                ))}
              </div>
              {sights.length > 8 && <p className="mt-3 text-sm text-ink-500">Plus {sights.slice(8).map((x) => x.name).join(', ')}.</p>}
            </section>
          )}

          {/* Itinerary */}
          {itinerary.length > 0 && (
            <section id="itinerary" className="scroll-mt-40 pt-12">
              <h2 className="font-display text-2xl font-semibold">Day-wise itinerary</h2>
              <ol className="relative mt-6 space-y-3 before:absolute before:bottom-4 before:left-[19px] before:top-4 before:w-px before:bg-brand-100">
                {itinerary.map((d, i) => (
                  <li key={d.day} className="relative pl-12">
                    <span className="absolute left-0 top-3 grid h-10 w-10 place-items-center rounded-full bg-brand-600 font-display text-xs font-bold text-white ring-4 ring-white">D{d.day}</span>
                    <details className="group rounded-2xl border border-line bg-white open:shadow-card" open={i < 2}>
                      <summary className="flex items-start justify-between gap-3 p-4">
                        <span>
                          <span className="block text-xs font-semibold uppercase tracking-wide text-brand-600">Day {d.day}{d.city ? ` · ${d.city}` : ''}</span>
                          <span className="mt-0.5 block font-semibold text-ink-900">{d.title}</span>
                        </span>
                        <Icon name="chevronDown" size={18} className="mt-1 shrink-0 text-ink-400 transition group-open:rotate-180" />
                      </summary>
                      <div className="border-t border-line px-4 pb-4 pt-2">
                        <div className="prose-tc text-[14.5px]" dangerouslySetInnerHTML={{ __html: d.html }} />
                        <div className="mt-3 flex flex-wrap gap-2 text-xs">
                          {d.meals && <span className="flex items-center gap-1.5 rounded-full bg-mist px-3 py-1.5"><Icon name="meal" size={13} className="text-brand-600" />{d.meals}</span>}
                        </div>
                        {d.stay && <div className="prose-tc mt-3 rounded-xl bg-mist px-4 py-2 text-[13px]"><p className="!mb-0 !mt-1 text-xs font-semibold uppercase tracking-wide text-ink-500">Overnight stay</p><div dangerouslySetInnerHTML={{ __html: d.stay }} /></div>}
                      </div>
                    </details>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {/* Hotels */}
          {hotelClasses.length > 0 && (
            <section id="hotels" className="scroll-mt-40 pt-12">
              <h2 className="font-display text-2xl font-semibold">Hotels</h2>
              <p className="mt-1 text-sm text-ink-500">Or similar, subject to availability at the time of booking.</p>
              <div className={`mt-5 grid gap-4 ${hotelClasses.length >= 3 ? 'md:grid-cols-3' : hotelClasses.length === 2 ? 'md:grid-cols-2' : ''}`}>
                {hotelClasses.map(([cls, hs]) => (
                  <div key={cls} className="rounded-2xl border border-line p-5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">{CLASS_LABEL[cls] || cls}</p>
                    <ul className="mt-3 space-y-3">
                      {hs.map((h, i) => (
                        <li key={i} className="flex items-start gap-2.5 text-sm">
                          <Icon name="hotel" size={16} className="mt-0.5 shrink-0 text-ink-400" />
                          <span><span className="font-medium">{h.name}</span>{h.stars ? <span className="ml-1 text-sun-500">{'★'.repeat(Number(h.stars))}</span> : null}<span className="block text-xs text-ink-500">{h.city}{h.nights ? ` · ${h.nights}N` : ''}</span></span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Inclusions */}
          <section id="inclusions" className="scroll-mt-40 pt-12">
            <h2 className="font-display text-2xl font-semibold">Inclusions & exclusions</h2>
            {includes.length || excludes.length ? (
              <div className="mt-5 grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-green-100 bg-green-50/50 p-5">
                  <p className="flex items-center gap-2 font-semibold text-green-800"><Icon name="check" size={18} /> Included</p>
                  <ul className="mt-3 space-y-2 text-[13.5px] text-ink-700">{includes.map((x, i) => <li key={i} className="flex gap-2"><Icon name="check" size={14} className="mt-1 shrink-0 text-green-600" />{x}</li>)}</ul>
                </div>
                <div className="rounded-2xl border border-line bg-mist p-5">
                  <p className="flex items-center gap-2 font-semibold text-ink-700"><Icon name="x" size={18} /> Not included</p>
                  <ul className="mt-3 space-y-2 text-[13.5px] text-ink-700">{excludes.map((x, i) => <li key={i} className="flex gap-2"><Icon name="x" size={14} className="mt-1 shrink-0 text-ink-400" />{x}</li>)}</ul>
                </div>
              </div>
            ) : (
              <p className="mt-3 text-sm text-ink-500">The full inclusion list, hotel names and day-wise plan are shared with your quote. Ask your planner for the detailed itinerary PDF.</p>
            )}
            {p.incl.tourManager && <p className="mt-4 flex items-center gap-2 text-sm text-ink-700"><Icon name="user" size={16} className="text-brand-600" /> A tour manager travels with the group.</p>}
          </section>

          {det?.thingsToNote?.length ? (
            <section id="notes" className="scroll-mt-40 pt-12">
              <h2 className="font-display text-2xl font-semibold">Things to note</h2>
              <details className="mt-4 rounded-2xl border border-line p-5">
                <summary className="flex items-center justify-between text-sm font-semibold">Important information before you book <Icon name="chevronDown" size={16} /></summary>
                <ul className="mt-3 space-y-2 text-[13.5px] text-ink-700">{det.thingsToNote.map((x, i) => <li key={i} className="flex gap-2"><span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-ink-400" />{x}</li>)}</ul>
              </details>
            </section>
          ) : null}

          {p.hubs.length > 0 && (
            <section id="departures" className="scroll-mt-40 pt-12">
              <h2 className="font-display text-2xl font-semibold">Departure cities</h2>
              <p className="mt-1 text-sm text-ink-500">Priced from these cities. Travelling from Chandigarh or Panchkula? We’ll quote the best connection.</p>
              <div className="mt-4 flex flex-wrap gap-2">{['Chandigarh', 'Delhi', ...p.hubs.filter((h) => !['Chandigarh', 'Delhi'].includes(h))].filter((h) => p.hubs.includes(h)).map((h) => <span key={h} className={`chip ${['Chandigarh', 'Delhi'].includes(h) ? '!border-brand-300 !bg-brand-50 !text-brand-800' : ''}`}>{h}</span>)}</div>
            </section>
          )}
        </div>

        {/* Sidebar */}
        <aside className="lg:sticky lg:top-[120px] lg:self-start">
          <PriceBox classes={classes} name={p.name} id={p.id} nights={p.nights} />
          {p.scope === 'international' && (
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Link href="/visa" className="rounded-2xl border border-line p-3 text-sm hover:border-brand-300"><Icon name="passport" size={18} className="text-brand-600" /><span className="mt-1.5 block font-semibold">Visa help</span><span className="text-xs text-ink-500">In-house desk</span></Link>
              <Link href="/forex" className="rounded-2xl border border-line p-3 text-sm hover:border-brand-300"><Icon name="currency" size={18} className="text-brand-600" /><span className="mt-1.5 block font-semibold">Forex</span><span className="text-xs text-ink-500">Cash & cards</span></Link>
            </div>
          )}
        </aside>
      </div>

      {sim.length > 0 && (
        <section className="container-x pt-16">
          <SectionHead eyebrow="You may also like" title="Similar holidays" />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{sim.map((s) => <PackageCard key={s.id} p={s} />)}</div>
        </section>
      )}
    </div>
  );
}
