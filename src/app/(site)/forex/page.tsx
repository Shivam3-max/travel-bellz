import type { Metadata } from 'next';
import Link from 'next/link';
import Icon from '@/components/Icon';
import Converter from '@/components/Converter';
import EnquiryForm from '@/components/EnquiryForm';
import { HeroSlot, Breadcrumbs, SectionHead } from '@/components/ui';
import { FOREX_SERVICES } from '@/data/forex';
import { getRates, getSettings } from '@/lib/content';

export const metadata: Metadata = { title: 'Forex — Buy Currency, Forex Cards, Send Money Abroad', description: 'Buy foreign currency, multi-currency forex cards, sell leftover currency and send money abroad through Thomas Cook forex — at Travel Bellz, Panchkula.' };

export default function Forex() {
  const RATES = getRates();
  const RATES_UPDATED = getSettings().forexUpdated;
  return (
    <>
      <HeroSlot slot="forex" size="md" eyebrow="Foreign exchange" title="Forex for every kind of trip" sub="Cash, cards and money transfers through Thomas Cook — one of India’s largest authorised forex networks." />
      <div className="container-x py-8">
        <Breadcrumbs items={[['Home', '/'], ['Forex']]} />
        <div className="mt-8 grid gap-8 lg:grid-cols-[1.3fr_1fr]">
          <div className="grid gap-4 sm:grid-cols-2">
            {FOREX_SERVICES.map((s) => (
              <Link key={s.slug} href={`/forex/${s.slug}`} className="card card-hover group p-6">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-600 transition group-hover:bg-brand-600 group-hover:text-white"><Icon name={s.icon} size={22} /></span>
                <p className="mt-4 font-display text-lg font-semibold">{s.title}</p>
                <p className="mt-1 text-sm text-ink-500">{s.short}</p>
                <p className="mt-4 flex items-center gap-1 text-sm font-semibold text-brand-600">Learn more <Icon name="arrow" size={15} /></p>
              </Link>
            ))}
            <div className="card flex flex-col justify-center bg-sun-50 p-6">
              <p className="font-display text-lg font-semibold">Students going abroad?</p>
              <p className="mt-1 text-sm text-ink-700">Fee remittance, a student forex card and blocked-account help — in one visit.</p>
              <Link href="/forex/money-transfer" className="mt-4 text-sm font-semibold text-brand-700">Student forex →</Link>
            </div>
          </div>
          <div className="space-y-4"><Converter rates={RATES} updated={RATES_UPDATED} /><div className="card p-6"><EnquiryForm kind="forex" compact title="Get today’s rate" sub="We’ll call with a live quote you can lock." /></div></div>
        </div>

        <section className="pt-14">
          <SectionHead eyebrow="Indicative rates" title="Currency rates at a glance" sub={`Indicative selling rates for forex cash/cards, ${RATES_UPDATED}. Call for the live rate.`} />
          <div className="overflow-hidden rounded-2xl border border-line">
            <table className="w-full text-sm">
              <thead className="bg-mist text-left text-xs uppercase tracking-wide text-ink-500"><tr><th className="px-4 py-3">Currency</th><th className="px-4 py-3">Code</th><th className="px-4 py-3 text-right">1 unit in ₹ (indicative)</th></tr></thead>
              <tbody>
                {RATES.map((r) => <tr key={r.code} className="border-t border-line"><td className="px-4 py-3">{r.flag} {r.name}</td><td className="px-4 py-3 font-medium">{r.code}</td><td className="px-4 py-3 text-right font-semibold">₹{r.inr}</td></tr>)}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-ink-500">Rates are indicative and change through the day. The final rate, GST and TCS (where applicable) are confirmed at the time of transaction as per RBI and income-tax rules.</p>
        </section>

        <section className="grid gap-4 pt-14 md:grid-cols-3">
          {[['shield', 'RBI-authorised channel', 'Transactions through Thomas Cook, an authorised dealer.'], ['clock', 'Rate lock', 'Block today’s rate with a small advance.'], ['pin', 'Pickup or delivery', 'Collect at our Panchkula office or get doorstep delivery where available.']].map(([ic, t, s]) => (
            <div key={t} className="flex gap-4 rounded-2xl border border-line p-5"><Icon name={ic} size={24} className="shrink-0 text-brand-600" /><span><b className="block">{t}</b><span className="text-sm text-ink-500">{s}</span></span></div>
          ))}
        </section>
      </div>
    </>
  );
}
