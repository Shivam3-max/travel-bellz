import type { Metadata } from 'next';
import Link from 'next/link';
import Icon from '@/components/Icon';
import Img from '@/components/Img';
import { HeroSlot, Breadcrumbs, SectionHead, TrustStrip } from '@/components/ui';
import { getPackages, getDestinations } from '@/lib/data';
import { publicSite } from '@/lib/content';
import { waHref } from '@/lib/site';

export const metadata: Metadata = { title: 'About Travel Bellz', description: 'Travel Bellz Private Limited is an authorised Thomas Cook India franchise partner in Panchkula — holidays, visas, forex and corporate travel.' };

export default function About() {
  const site = publicSite();
  const waLink = (t: string) => waHref(site.whatsapp, t);
  const countries = getDestinations().filter((d) => d.kind === 'country').length;
  return (
    <>
      <HeroSlot slot="about" size="md" eyebrow="About us" title="A Panchkula travel desk with Thomas Cook behind it" sub="Travel Bellz brings the full Thomas Cook India catalogue to the Tricity — with the personal attention of a local team." />
      <div className="container-x py-8">
        <Breadcrumbs items={[['Home', '/'], ['About']]} />
        <div className="mt-8 grid items-center gap-10 lg:grid-cols-2">
          <div>
            <p className="eyebrow mb-2">Who we are</p>
            <h2 className="font-display text-2xl font-bold md:text-3xl">{site.legalName}</h2>
            <div className="mt-4 space-y-4 text-[15.5px] leading-relaxed text-ink-700">
              <p>We are an authorised franchise partner of Thomas Cook (India) Limited — one of India’s oldest and largest travel companies, set up in 1881. Every holiday package, forex product and insurance plan we sell is a Thomas Cook product, operated through its national and global network.</p>
              <p>What we add is the local layer: a team in Panchkula you can call, message or visit; planners who know what families from the Tricity look for; and our own visa desk, which checks every file before it goes to the embassy.</p>
              <p>Whether it is a weekend in Shimla, a first trip to Dubai, a Europe group tour for the parents or a company offsite, we plan it like it’s our own.</p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3"><Link href="/contact" className="btn btn-primary">Visit our office</Link><Link href="/plan-my-trip" className="btn btn-ghost">Plan a trip</Link></div>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl"><Img src="office" group="svc" alt="Travel Bellz office" label="Office photo — add yours" /></div>
        </div>
        <div className="mt-14 grid grid-cols-2 gap-4 md:grid-cols-4">
          {[getPackages().length >= 20 ? [`${getPackages().length}+`, 'Holiday packages'] : ['24 hrs', 'Quote turnaround'], [`${countries}+`, 'Countries covered'], ['30+', 'Visa countries'], ['25+', 'Forex currencies']].map(([n, l]) => (
            <div key={l} className="rounded-2xl bg-mist p-6 text-center"><p className="font-display text-3xl font-bold text-brand-700">{n}</p><p className="mt-1 text-sm text-ink-500">{l}</p></div>
          ))}
        </div>
        <section className="pt-16">
          <SectionHead eyebrow="What we do" title="Everything for the trip, under one roof" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[['sun', 'Holidays', 'Group tours, customised holidays and tailor-made trips across India and 80+ countries.', '/holidays'], ['heart', 'Honeymoons', 'Romantic escapes planned around the two of you.', '/honeymoon'], ['passport', 'Visa services', 'Our specialty — tourist, business, student and family visas.', '/visa'], ['currency', 'Forex', 'Currency, forex cards, buy-back and overseas remittance.', '/forex'], ['briefcase', 'Corporate & MICE', 'Business travel, offsites, incentives and events.', '/corporate'], ['shield', 'Travel insurance', 'Overseas, student and senior-citizen cover.', '/travel-insurance']].map(([ic, t, s, h]) => (
              <Link key={t} href={h} className="card card-hover p-6"><Icon name={ic} size={24} className="text-brand-600" /><p className="mt-3 font-display text-lg font-semibold">{t}</p><p className="mt-1 text-sm text-ink-500">{s}</p></Link>
            ))}
          </div>
        </section>
        <section className="pt-16"><TrustStrip /></section>
        <section className="pt-16">
          <SectionHead eyebrow="Our team" title="The people who’ll plan your trip" sub="Team photos and introductions go here." />
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {['Founder', 'Holiday planner', 'Visa specialist', 'Forex & corporate'].map((r) => (
              <div key={r} className="card overflow-hidden"><div className="ph grid aspect-square place-items-center text-brand-300"><Icon name="user" size={56} /></div><div className="p-4"><p className="font-semibold">Name</p><p className="text-sm text-ink-500">{r}</p></div></div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
