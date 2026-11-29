import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Icon from '@/components/Icon';
import Img from '@/components/Img';
import EnquiryForm from '@/components/EnquiryForm';
import PackageCard from '@/components/PackageCard';
import { HeroSlot, Breadcrumbs } from '@/components/ui';
import { COMMON_DOCS } from '@/data/visa';
import { getVisa } from '@/lib/content';
import { getPackages } from '@/lib/data';
import { publicSite } from '@/lib/content';
import { waHref } from '@/lib/site';

export async function generateMetadata({ params }: { params: Promise<{ country: string }> }): Promise<Metadata> {
  const v = getVisa((await params).country);
  return v ? { title: `${v.name} Visa for Indians — Documents & Process`, description: `${v.name} visa: ${v.mode}, typical processing ${v.processing}. Document checklist and application help from Travel Bellz visa desk, Panchkula.` } : {};
}

export default async function VisaCountry({ params }: { params: Promise<{ country: string }> }) {
  const v = getVisa((await params).country);
  if (!v) notFound();
  const waLink = (t: string) => waHref(publicSite().whatsapp, t);
  const key = v.name.split(/[ (/]/)[0].toLowerCase();
  const related = v.slug === 'schengen'
    ? getPackages().filter((p) => p.region === 'Europe').slice(0, 3)
    : getPackages().filter((p) => p.countries.some((c) => c.toLowerCase().includes(key)) || p.cities.some((c) => c.name.toLowerCase().includes(key))).slice(0, 3);
  return (
    <>
      <HeroSlot slot="visa" size="sm" eyebrow="Visa services" title={`${v.name} visa`} sub={`${v.mode} · typical processing ${v.processing}`} />
      <div className="container-x py-8">
        <Breadcrumbs items={[['Home', '/'], ['Visa', '/visa'], [v.name]]} />
        <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_360px]">
          <div>
            <div className="relative aspect-[16/7] overflow-hidden rounded-3xl"><Img src={v.image} alt={v.name} label={v.name} eager /></div>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {[['passport', 'Visa type', v.mode], ['clock', 'Typical processing', v.processing], ['pin', 'Region', v.region]].map(([ic, l, val]) => (
                <div key={l} className="rounded-2xl border border-line p-4"><Icon name={ic} size={19} className="text-brand-600" /><p className="mt-2 text-xs text-ink-500">{l}</p><p className="text-sm font-semibold">{val}</p></div>
              ))}
            </div>
            {(v as { fee?: string }).fee && <p className="mt-4 inline-flex items-center gap-2 rounded-xl bg-brand-50 px-4 py-2.5 text-sm font-semibold text-brand-800"><Icon name="tag" size={16} /> Our service fee: {(v as { fee?: string }).fee}</p>}
            <h2 className="mt-10 font-display text-xl font-semibold">Good to know</h2>
            <ul className="mt-3 space-y-2">{v.notes.map((n) => <li key={n} className="flex gap-2.5 text-[15px] text-ink-700"><Icon name="info" size={17} className="mt-0.5 shrink-0 text-brand-500" />{n}</li>)}</ul>
            <h2 className="mt-10 font-display text-xl font-semibold">Document checklist</h2>
            <p className="mt-1 text-sm text-ink-500">A typical tourist-visa file. We tailor it to your profile.</p>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-line p-5">
                <p className="text-sm font-semibold">Specific to {v.name}</p>
                <ul className="mt-3 space-y-2 text-sm text-ink-700">{v.extraDocs.map((d) => <li key={d} className="flex gap-2"><Icon name="check" size={15} className="mt-0.5 shrink-0 text-green-600" />{d}</li>)}</ul>
              </div>
              <div className="rounded-2xl border border-line bg-mist p-5">
                <p className="text-sm font-semibold">Usually required</p>
                <ul className="mt-3 space-y-2 text-sm text-ink-700">{COMMON_DOCS.map((d) => <li key={d} className="flex gap-2"><Icon name="doc" size={15} className="mt-0.5 shrink-0 text-ink-400" />{d}</li>)}</ul>
              </div>
            </div>
            <h2 className="mt-10 font-display text-xl font-semibold">How it works with Travel Bellz</h2>
            <ol className="mt-4 grid gap-3 md:grid-cols-4">
              {['Share your travel dates & profile', 'Get your personal checklist', 'We review, fill forms & book slots', 'Track until your visa is out'].map((s, i) => (
                <li key={s} className="rounded-2xl border border-line p-4"><span className="font-display text-2xl font-bold text-brand-200">0{i + 1}</span><p className="mt-1 text-sm font-medium">{s}</p></li>
              ))}
            </ol>
            <p className="mt-6 rounded-xl bg-sun-50 p-4 text-xs leading-relaxed text-ink-700"><b>Please note:</b> visa rules, fees and timelines change frequently and differ by profile. The information above is indicative; our visa desk confirms current requirements before you apply. Visa grant is at the sole discretion of the embassy/consulate.</p>
            {related.length > 0 && (
              <div className="mt-12">
                <p className="mb-4 font-display text-xl font-semibold">Holidays to {v.name}</p>
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{related.map((p) => <PackageCard key={p.id} p={p} />)}</div>
              </div>
            )}
          </div>
          <aside className="lg:sticky lg:top-[120px] lg:self-start">
            <div className="card p-6"><EnquiryForm kind="visa" compact context={`${v.name} visa`} title={`Apply for a ${v.name} visa`} sub="Our visa desk will call you with your checklist." /></div>
            <a href={waLink(`Hi Travel Bellz, I need help with a ${v.name} visa.`)} target="_blank" rel="noopener" className="btn btn-wa mt-3 w-full"><Icon name="whatsapp" size={17} /> Ask on WhatsApp</a>
            <Link href="/travel-insurance" className="mt-3 flex items-center gap-3 rounded-2xl border border-line p-4 text-sm hover:border-brand-300"><Icon name="shield" size={20} className="text-brand-600" /><span><b className="block">Need travel insurance?</b><span className="text-xs text-ink-500">Mandatory for Schengen, wise everywhere.</span></span></Link>
          </aside>
        </div>
      </div>
    </>
  );
}
