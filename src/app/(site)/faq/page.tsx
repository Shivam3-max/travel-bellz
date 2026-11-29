import type { Metadata } from 'next';
import Link from 'next/link';
import Icon from '@/components/Icon';
import { HeroSlot, Breadcrumbs } from '@/components/ui';
import { getFaqs } from '@/lib/content';

export const metadata: Metadata = { title: 'FAQs', description: 'Answers to common questions about booking holidays, visas and forex with Travel Bellz, Thomas Cook partner in Panchkula.' };

export default function Faq() {
  const rows = getFaqs();
  const FAQ: [string, [string, string][]][] = [...new Set(rows.map((r) => r.section))].map((sec) => [sec, rows.filter((r) => r.section === sec).map((r) => [r.q, r.a] as [string, string])]);
  return (
    <>
      <HeroSlot size="sm" eyebrow="Help" title="Frequently asked questions" />
      <div className="container-x max-w-4xl py-8">
        <Breadcrumbs items={[['Home', '/'], ['FAQs']]} />
        {FAQ.map(([sec, qs]) => (
          <section key={sec} className="mt-10">
            <h2 className="mb-3 font-display text-xl font-semibold">{sec}</h2>
            <div className="space-y-2">
              {qs.map(([q, a]) => (
                <details key={q} className="group rounded-2xl border border-line bg-white px-5 py-4 open:shadow-card">
                  <summary className="flex items-center justify-between gap-4 font-semibold">{q}<Icon name="chevronDown" size={18} className="shrink-0 text-ink-400 transition group-open:rotate-180" /></summary>
                  <p className="mt-3 text-[15px] leading-relaxed text-ink-700">{a}</p>
                </details>
              ))}
            </div>
          </section>
        ))}
        <div className="mt-12 rounded-2xl bg-mist p-6 text-center"><p className="font-semibold">Still have a question?</p><Link href="/contact" className="btn btn-primary mt-4">Contact us</Link></div>
      </div>
    </>
  );
}
