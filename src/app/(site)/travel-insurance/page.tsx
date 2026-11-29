import type { Metadata } from 'next';
import Icon from '@/components/Icon';
import Img from '@/components/Img';
import EnquiryForm from '@/components/EnquiryForm';
import { HeroSlot, Breadcrumbs } from '@/components/ui';

export const metadata: Metadata = { title: 'Travel Insurance — Overseas, Student & Senior Citizen', description: 'Overseas travel insurance for holidays, students and senior citizens. Schengen-compliant cover arranged by Travel Bellz, Panchkula.' };

export default function Insurance() {
  return (
    <>
      <HeroSlot slot="insurance" size="sm" eyebrow="Travel insurance" title="Holidays are planned. Emergencies aren’t." sub="Overseas, student and senior-citizen travel insurance — arranged with your trip." />
      <div className="container-x py-8">
        <Breadcrumbs items={[['Home', '/'], ['Travel Insurance']]} />
        <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_360px]">
          <div>
            <div className="relative aspect-[16/7] overflow-hidden rounded-3xl"><Img src="insurance" group="svc" alt="Travel insurance" label="Travel insurance" eager /></div>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {[['globe', 'Overseas travel', 'For holidays and business trips abroad. Schengen-compliant plans available.'], ['users', 'Student travel', 'Long-duration cover for students studying abroad.'], ['user', 'Senior citizens', 'Plans for travellers above 60, including higher age bands.']].map(([ic, t, s]) => (
                <div key={t} className="card p-5"><Icon name={ic} size={22} className="text-brand-600" /><p className="mt-3 font-semibold">{t}</p><p className="mt-1 text-sm text-ink-500">{s}</p></div>
              ))}
            </div>
            <h2 className="mt-10 font-display text-xl font-semibold">What a good policy covers</h2>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {['Emergency medical expenses & hospitalisation abroad', 'Loss of passport & documents', 'Loss or delay of checked-in baggage', 'Trip cancellation, curtailment & delay', 'Missed connections', 'Personal liability', 'Emergency evacuation', 'Home burglary while you travel (on select plans)'].map((x) => <p key={x} className="flex gap-2 text-sm text-ink-700"><Icon name="check" size={16} className="mt-0.5 shrink-0 text-green-600" />{x}</p>)}
            </div>
            <p className="mt-6 rounded-xl bg-sun-50 p-4 text-sm text-ink-700"><b>Schengen visas</b> require insurance with at least €30,000 medical cover valid across all Schengen states. We match the policy to your visa application.</p>
            <p className="mt-4 text-xs text-ink-500">Insurance is the subject matter of solicitation. Policies are issued by licensed insurers; cover, exclusions and premiums are as per the policy wording.</p>
          </div>
          <aside className="lg:sticky lg:top-[120px] lg:self-start"><div className="card p-6"><EnquiryForm kind="insurance" compact context="Travel insurance" title="Get an insurance quote" sub="Share your travel dates and ages." /></div></aside>
        </div>
      </div>
    </>
  );
}
