import Link from 'next/link';
import Logo from './Logo';
import Icon from './Icon';
import { publicSite } from '@/lib/content';
import { waHref } from '@/lib/site';

const cols = [
  { h: 'Holidays', l: [['India Holidays', '/holidays/india'], ['International Holidays', '/holidays/international'], ['Group Tours', '/group-tours'], ['Customised Holidays', '/customised-holidays'], ['Honeymoon Packages', '/honeymoon'], ['Deals & Offers', '/deals']] },
  { h: 'Themes', l: [['Family', '/themes/family'], ['Pilgrimage', '/themes/pilgrimage'], ['Luxury', '/themes/luxury'], ['Adventure', '/themes/adventure'], ['Wildlife', '/themes/wildlife'], ['Cruises', '/themes/cruise']] },
  { h: 'Services', l: [['Visa Services', '/visa'], ['Buy Forex', '/forex/buy-currency'], ['Forex Cards', '/forex/forex-cards'], ['Send Money Abroad', '/forex/money-transfer'], ['Corporate & MICE', '/corporate'], ['Travel Insurance', '/travel-insurance']] },
  { h: 'Travel Bellz', l: [['About Us', '/about'], ['Contact & Office', '/contact'], ['Plan My Trip', '/plan-my-trip'], ['FAQs', '/faq'], ['Privacy Policy', '/privacy'], ['Terms & Conditions', '/terms']] },
];

export default function Footer() {
  const site = publicSite();
  const waLink = (t: string) => waHref(site.whatsapp, t);
  return (
    <footer className="mt-10 bg-brand-900 text-brand-100">
      <div className="container-x grid gap-10 py-14 lg:grid-cols-[1.3fr_repeat(4,1fr)]">
        <div>
          <Logo light />
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-brand-200">
            {site.legalName} — {site.partnerLine.toLowerCase()}. Holidays, visas, forex and business travel, planned by people you can meet in Panchkula.
          </p>
          <div className="mt-6 space-y-2.5 text-sm">
            <a href={site.phoneHref} className="flex items-center gap-2.5 hover:text-white"><Icon name="phone" size={16} className="text-sun-400" /> {site.phone}</a>
            <a href={waLink('Hi Travel Bellz!')} target="_blank" rel="noopener" className="flex items-center gap-2.5 hover:text-white"><Icon name="whatsapp" size={16} className="text-sun-400" /> WhatsApp us</a>
            <a href={`mailto:${site.email}`} className="flex items-center gap-2.5 hover:text-white"><Icon name="mail" size={16} className="text-sun-400" /> {site.email}</a>
            <p className="flex items-center gap-2.5"><Icon name="pin" size={16} className="text-sun-400" /> {site.address}</p>
            <p className="flex items-center gap-2.5"><Icon name="clock" size={16} className="text-sun-400" /> {site.hours}</p>
          </div>
        </div>
        {cols.map((c) => (
          <div key={c.h}>
            <p className="mb-4 font-display text-sm font-semibold text-white">{c.h}</p>
            <ul className="space-y-2.5 text-sm">
              {c.l.map(([label, href]) => <li key={href}><Link href={href} className="text-brand-200 hover:text-white">{label}</Link></li>)}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col gap-3 py-6 text-xs text-brand-300 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} {site.legalName}. All rights reserved.</p>
          <p className="max-w-2xl md:text-right">Holiday packages, forex and allied products are provided by Thomas Cook (India) Limited and sold by Travel Bellz as an authorised franchise partner. Prices, itineraries and availability are subject to change.</p>
        </div>
      </div>
    </footer>
  );
}
