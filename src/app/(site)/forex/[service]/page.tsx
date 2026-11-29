import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Icon from '@/components/Icon';
import Img from '@/components/Img';
import Converter from '@/components/Converter';
import EnquiryForm from '@/components/EnquiryForm';
import { HeroSlot, Breadcrumbs } from '@/components/ui';
import { FOREX_SERVICES, forexBySlug } from '@/data/forex';
import { getRates, getSettings } from '@/lib/content';

export function generateStaticParams() { return FOREX_SERVICES.map((s) => ({ service: s.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ service: string }> }): Promise<Metadata> {
  const s = forexBySlug((await params).service);
  return s ? { title: s.title, description: s.intro } : {};
}

export default async function ForexService({ params }: { params: Promise<{ service: string }> }) {
  const s = forexBySlug((await params).service);
  if (!s) notFound();
  return (
    <>
      <HeroSlot slot="forex" size="sm" eyebrow="Forex" title={s.title} sub={s.short} />
      <div className="container-x py-8">
        <Breadcrumbs items={[['Home', '/'], ['Forex', '/forex'], [s.title]]} />
        <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_360px]">
          <div>
            <div className="relative aspect-[16/7] overflow-hidden rounded-3xl"><Img src={s.image} group="svc" alt={s.title} label={s.title} eager /></div>
            <p className="mt-6 text-[15.5px] leading-relaxed text-ink-700">{s.intro}</p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">{s.points.map((x) => <div key={x} className="flex gap-3 rounded-2xl border border-line p-4 text-sm"><Icon name="check" size={17} className="mt-0.5 shrink-0 text-green-600" />{x}</div>)}</div>
            <h2 className="mt-10 font-display text-xl font-semibold">How it works</h2>
            <ol className="mt-4 grid gap-3 md:grid-cols-4">{s.steps.map((x, i) => <li key={x} className="rounded-2xl border border-line p-4"><span className="font-display text-2xl font-bold text-brand-200">0{i + 1}</span><p className="mt-1 text-sm">{x}</p></li>)}</ol>
            <h2 className="mt-10 font-display text-xl font-semibold">Documents</h2>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">{s.docs.map((d) => <li key={d} className="flex gap-2 text-sm text-ink-700"><Icon name="doc" size={16} className="mt-0.5 text-brand-500" />{d}</li>)}</ul>
            <p className="mt-6 rounded-xl bg-mist p-4 text-xs leading-relaxed text-ink-500">All forex transactions are subject to RBI guidelines, KYC and applicable GST. Tax Collected at Source (TCS) under section 206C(1G) applies to certain remittances as per current income-tax rules — we explain what applies to you before you pay.</p>
            <div className="mt-10 flex flex-wrap gap-2">{FOREX_SERVICES.filter((x) => x.slug !== s.slug).map((x) => <Link key={x.slug} href={`/forex/${x.slug}`} className="chip hover:border-brand-300">{x.title}</Link>)}</div>
          </div>
          <aside className="space-y-4 lg:sticky lg:top-[120px] lg:self-start">
            <div className="card p-6"><EnquiryForm kind="forex" compact context={s.title} title="Get a live quote" /></div>
            <Converter rates={getRates()} updated={getSettings().forexUpdated} />
          </aside>
        </div>
      </div>
    </>
  );
}
