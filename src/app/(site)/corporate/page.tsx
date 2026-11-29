import type { Metadata } from 'next';
import Icon from '@/components/Icon';
import Img from '@/components/Img';
import EnquiryForm from '@/components/EnquiryForm';
import { HeroSlot, Breadcrumbs, SectionHead } from '@/components/ui';

export const metadata: Metadata = { title: 'Corporate Travel & MICE', description: 'Business travel management, meetings, incentive trips, conferences and exhibitions — Thomas Cook corporate services through Travel Bellz, Panchkula.' };

const SERVICES = [
  ['briefcase', 'Business travel management', 'Air tickets, hotels, cabs and rail for your team with travel-policy controls, approvals and a single monthly invoice.'],
  ['users', 'Meetings & offsites', 'Leadership offsites and team retreats in the hills or abroad — venue, stay, transport and activities.'],
  ['sparkle', 'Incentive trips', 'Reward dealers and top performers with memorable group trips planned end to end.'],
  ['grid', 'Conferences', 'Delegate travel, venue sourcing, registrations and on-ground management.'],
  ['flag', 'Events & exhibitions', 'Trade-fair travel, stand logistics support and group visas for exhibitions worldwide.'],
  ['passport', 'Staff visas & forex', 'Business visas, forex cards and corporate remittances handled by our desks.'],
];

export default function Corporate() {
  return (
    <>
      <HeroSlot slot="corporate" size="md" eyebrow="For businesses" title="Corporate travel & MICE, handled end to end" sub="One partner for business travel, offsites, incentives, conferences and exhibitions — backed by Thomas Cook’s corporate network." />
      <div className="container-x py-8">
        <Breadcrumbs items={[['Home', '/'], ['Corporate & MICE']]} />
        <section className="pt-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map(([ic, t, s]) => (
              <div key={t} className="card p-6"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-600"><Icon name={ic} size={22} /></span><p className="mt-4 font-display text-lg font-semibold">{t}</p><p className="mt-1.5 text-sm leading-relaxed text-ink-500">{s}</p></div>
            ))}
          </div>
        </section>
        <section className="grid items-center gap-8 pt-16 lg:grid-cols-2">
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl"><Img src="mice" group="svc" alt="Conference event" label="MICE" /></div>
          <div>
            <SectionHead eyebrow="Why companies choose us" title="Local service, national muscle" />
            <ul className="space-y-3 text-[15px]">
              {['A dedicated account manager in Panchkula / Tricity', 'Thomas Cook corporate rates and global partner network', 'Travel policy, approval workflows and MIS reports', 'GST-compliant invoicing and consolidated billing', '24×7 support for travellers on the road', 'Group visas and forex for staff, handled in-house'].map((x) => <li key={x} className="flex gap-3"><Icon name="check" size={18} className="mt-0.5 shrink-0 text-green-600" />{x}</li>)}
            </ul>
          </div>
        </section>
        <section className="mt-16 grid gap-8 rounded-3xl bg-brand-800 p-6 text-white md:p-10 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-sun-300">Talk to the corporate desk</p>
            <h2 className="font-display text-2xl font-bold md:text-3xl">Planning an offsite, incentive trip or event?</h2>
            <p className="mt-3 text-brand-100">Share the basics — group size, dates and budget. We’ll come back with options and a proposal.</p>
          </div>
          <div className="rounded-2xl bg-white p-6 text-ink-900"><EnquiryForm kind="corporate" title="" /></div>
        </section>
      </div>
    </>
  );
}
