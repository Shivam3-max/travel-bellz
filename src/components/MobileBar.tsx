import Link from 'next/link';
import Icon from './Icon';
import { publicSite } from '@/lib/content';
import { waHref } from '@/lib/site';

export default function MobileBar() {
  const site = publicSite();
  const waLink = (t: string) => waHref(site.whatsapp, t);
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 border-t border-line bg-white/95 backdrop-blur md:hidden">
      <a href={site.phoneHref} className="flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-semibold text-ink-700"><Icon name="phone" size={19} className="text-brand-600" />Call</a>
      <a href={waLink('Hi Travel Bellz, I would like help planning a trip.')} target="_blank" rel="noopener" className="flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-semibold text-ink-700"><Icon name="whatsapp" size={19} className="text-[#1faa59]" />WhatsApp</a>
      <Link href="/plan-my-trip" className="flex flex-col items-center gap-0.5 bg-sun-400 py-2.5 text-[11px] font-semibold text-ink-900"><Icon name="sparkle" size={19} />Plan My Trip</Link>
    </div>
  );
}
