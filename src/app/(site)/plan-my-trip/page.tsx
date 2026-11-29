import type { Metadata } from 'next';
import TripBuilder from '@/components/TripBuilder';
import Icon from '@/components/Icon';
import { HeroSlot } from '@/components/ui';
import { getPackageById } from '@/lib/data';

export const metadata: Metadata = { title: 'Plan My Trip — Tailor-made Holidays', description: 'Tell us where, when and how you like to travel — a Travel Bellz planner in Panchkula sends a day-by-day plan with prices within 24 hours.' };

export default async function Plan({ searchParams }: { searchParams: Promise<{ to?: string; month?: string; pax?: string; from?: string }> }) {
  const sp = await searchParams;
  const pkg = sp.from ? getPackageById(sp.from) : undefined;
  return (
    <>
      <HeroSlot slot="plan" size="sm" eyebrow="Tailor-made" title={pkg ? `Customise “${pkg.name}”` : 'Plan a trip that’s entirely yours'} sub="Six quick steps. A real planner — not an algorithm — sends your plan within 24 hours." />
      <div className="container-x grid gap-8 py-10 lg:grid-cols-[1fr_300px]">
        <TripBuilder init={{ to: sp.to || (pkg ? (pkg.scope === 'india' ? pkg.state : pkg.countries[0]) : undefined), month: sp.month, pax: sp.pax, fromPkg: pkg ? `${pkg.name} (${pkg.id})` : undefined }} />
        <aside className="space-y-4">
          {[
            ['clock', 'Plan in 24 hours', 'Day-by-day itinerary with hotel options and a full price breakup.'],
            ['sliders', 'Change anything', 'Swap hotels, add nights, drop a city — revisions are free.'],
            ['passport', 'Visa & forex included', 'Our desks handle the paperwork for international trips.'],
            ['shield', 'Thomas Cook on the ground', 'Operated through Thomas Cook’s global network.'],
          ].map(([ic, t, s]) => (
            <div key={t} className="flex gap-3 rounded-2xl border border-line p-4">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600"><Icon name={ic} size={19} /></span>
              <span><span className="block text-sm font-semibold">{t}</span><span className="block text-xs leading-relaxed text-ink-500">{s}</span></span>
            </div>
          ))}
        </aside>
      </div>
    </>
  );
}
