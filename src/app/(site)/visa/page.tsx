import type { Metadata } from 'next';
import Link from 'next/link';
import Icon from '@/components/Icon';
import Img from '@/components/Img';
import EnquiryForm from '@/components/EnquiryForm';
import { HeroSlot, Breadcrumbs, SectionHead } from '@/components/ui';
import { getVisas } from '@/lib/content';

export const metadata: Metadata = { title: 'Visa Services — Tourist, Business & Student Visas', description: 'Travel Bellz visa desk in Panchkula: Schengen, UK, USA, Dubai, Singapore, Australia and 30+ countries. Document checks, forms, appointments and tracking.' };

export default function VisaHub() {
  const VISAS = getVisas();
  const regions = [...new Set(VISAS.map((v) => v.region))];
  return (
    <>
      <HeroSlot slot="visa" size="md" eyebrow="Visa services · our specialty" title="Visas done right the first time" sub="Document checks, forms, appointments and follow-up for 30+ countries — from our visa desk in Panchkula." />
      <div className="container-x py-8">
        <Breadcrumbs items={[['Home', '/'], ['Visa']]} />
        <div className="mt-8 grid gap-4 md:grid-cols-4">
          {[['doc', 'Personal checklist', 'Made for your profile — salaried, self-employed, student or retired.'], ['passport', 'Forms & cover letters', 'We fill forms and draft cover letters and itineraries.'], ['calendar', 'Appointments', 'Biometrics / interview slots booked and prepared for.'], ['check', 'Tracking', 'Updates until your passport is back in your hands.']].map(([ic, t, s]) => (
            <div key={t} className="card p-5"><span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-600"><Icon name={ic} size={20} /></span><p className="mt-4 font-semibold">{t}</p><p className="mt-1 text-sm text-ink-500">{s}</p></div>
          ))}
        </div>

        <section className="pt-14">
          <SectionHead eyebrow="Choose a country" title="Visa requirements by country" sub="Indicative information for Indian passport holders. Rules change often — our visa desk confirms the latest before you apply." />
          {regions.map((r) => (
            <div key={r} className="mb-8">
              <p className="mb-3 font-display text-lg font-semibold">{r}</p>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                {VISAS.filter((v) => v.region === r).map((v) => (
                  <Link key={v.slug} href={`/visa/${v.slug}`} className="card card-hover group overflow-hidden">
                    <div className="aspect-[16/9] overflow-hidden"><Img src={v.image} alt={v.name} label={v.name} className="transition duration-500 group-hover:scale-105" /></div>
                    <div className="p-3.5">
                      <p className="font-semibold">{v.name}</p>
                      <p className="mt-0.5 line-clamp-1 text-xs text-ink-500">{v.mode}</p>
                      <p className="mt-2 flex items-center gap-1 text-[11px] text-brand-700"><Icon name="clock" size={12} /> {v.processing}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </section>

        <section className="grid gap-8 rounded-3xl bg-mist p-6 md:p-10 lg:grid-cols-[1fr_1fr]">
          <div>
            <p className="eyebrow mb-2">Why apply with us</p>
            <h2 className="font-display text-2xl font-bold md:text-3xl">Fewer rejections, less running around</h2>
            <ul className="mt-5 space-y-3 text-[15px]">
              {['Most rejections come from missing or weak documents — we review every file before submission', 'Help with financial documents, sponsorship letters and NOC formats', 'Family and group applications handled together', 'Travel insurance and forex arranged alongside your visa', 'Office in Panchkula — drop your documents in person'].map((x) => <li key={x} className="flex gap-3"><Icon name="check" size={18} className="mt-0.5 shrink-0 text-green-600" />{x}</li>)}
            </ul>
            <p className="mt-6 text-xs text-ink-500">Travel Bellz assists with documentation and submission. Visa decisions rest solely with the embassy or consulate; government and service fees are payable as applicable.</p>
          </div>
          <div className="card p-6"><EnquiryForm kind="visa" title="Ask our visa desk" sub="Tell us the country and purpose — we’ll send your checklist." /></div>
        </section>
      </div>
    </>
  );
}
