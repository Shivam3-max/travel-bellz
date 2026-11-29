import type { Metadata } from 'next';
import Icon from '@/components/Icon';
import EnquiryForm from '@/components/EnquiryForm';
import { HeroSlot, Breadcrumbs } from '@/components/ui';
import { publicSite, getSettings } from '@/lib/content';
import { waHref } from '@/lib/site';

export const metadata: Metadata = { title: 'Contact Travel Bellz — Panchkula Office', description: 'Call, WhatsApp or visit Travel Bellz in Panchkula for holidays, visas, forex and corporate travel.' };

export default function Contact() {
  const site = publicSite();
  const waLink = (t: string) => waHref(site.whatsapp, t);
  return (
    <>
      <HeroSlot slot="contact" size="sm" eyebrow="Contact" title="Talk to us — or drop by" sub="Call, WhatsApp, email or visit our Panchkula office. Real people, quick answers." />
      <div className="container-x py-8">
        <Breadcrumbs items={[['Home', '/'], ['Contact']]} />
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_1.1fr]">
          <div className="space-y-3">
            {[['phone', 'Call us', site.phone, site.phoneHref], ['whatsapp', 'WhatsApp', 'Chat with a planner', waLink('Hi Travel Bellz!')], ['mail', 'Email', site.email, `mailto:${site.email}`], ['pin', 'Office', site.address, `https://maps.google.com/?q=${encodeURIComponent(site.mapQuery)}`], ['clock', 'Hours', site.hours, '']].map(([ic, l, v, h]) => (
              <a key={l} href={h || undefined} target={h.startsWith('http') ? '_blank' : undefined} rel="noopener" className="flex items-center gap-4 rounded-2xl border border-line p-5 transition hover:border-brand-300">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-600"><Icon name={ic} size={21} /></span>
                <span><span className="block text-xs text-ink-500">{l}</span><span className="block font-semibold">{v}</span></span>
              </a>
            ))}
            {/^https:\/\/www\.google\.com\/maps\/embed/.test(getSettings().mapEmbed || '') ? (
              <iframe src={getSettings().mapEmbed} title="Travel Bellz office location" className="aspect-[16/9] w-full rounded-2xl border border-line" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
            ) : (
              <a href={`https://maps.google.com/?q=${encodeURIComponent(site.mapQuery)}`} target="_blank" rel="noopener" className="ph grid aspect-[16/9] place-items-center overflow-hidden rounded-2xl border border-line text-center text-sm text-ink-700">
                <span><Icon name="pin" size={28} className="mx-auto mb-2 text-brand-500" />{site.address}<span className="mt-1 block text-xs font-semibold text-brand-600">Open in Google Maps →</span></span>
              </a>
            )}
          </div>
          <div className="card p-6 md:p-8"><EnquiryForm kind="general" title="Send us a message" sub="Holidays, visa, forex or corporate — tell us what you need." /></div>
        </div>
      </div>
    </>
  );
}
