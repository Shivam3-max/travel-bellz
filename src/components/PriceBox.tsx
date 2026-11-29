'use client';
import { useState } from 'react';
import Link from 'next/link';
import Icon from './Icon';
import EnquiryForm from './EnquiryForm';
import { useSite } from '@/components/SiteContext';

type Cls = { key: string; label: string; price: number; strike: number };

export default function PriceBox({ classes, name, id, nights }: { classes: Cls[]; name: string; id: string; nights: number }) {
  const { wa: waLink } = useSite();
  const [sel, setSel] = useState(classes[0]?.key);
  const [form, setForm] = useState(false);
  const c = classes.find((x) => x.key === sel) || classes[0];
  const off = c && c.strike > c.price ? Math.round((1 - c.price / c.strike) * 100) : 0;
  return (
    <div className="card overflow-hidden">
      <div className="p-5">
        {classes.length > 1 && (
          <div className="mb-4 grid gap-1 rounded-xl bg-mist p-1" style={{ gridTemplateColumns: `repeat(${classes.length}, 1fr)` }} role="tablist" aria-label="Hotel class">
            {classes.map((x) => (
              <button key={x.key} role="tab" aria-selected={sel === x.key} onClick={() => setSel(x.key)} className={`rounded-lg py-2 text-xs font-semibold transition ${sel === x.key ? 'bg-white text-brand-700 shadow-sm' : 'text-ink-500 hover:text-ink-900'}`}>{x.label}</button>
            ))}
          </div>
        )}
        <p className="text-xs text-ink-500">Starting price per adult{classes.length > 1 ? ` · ${c?.label} hotels` : ''}</p>
        <div className="mt-1 flex items-baseline gap-2">
          <span className="font-display text-3xl font-bold text-ink-900">{c?.price ? '₹' + c.price.toLocaleString('en-IN') : 'On request'}</span>
          {off > 0 && <span className="text-sm text-ink-400 line-through">₹{c!.strike.toLocaleString('en-IN')}</span>}
        </div>
        {off > 0 && <p className="mt-1 inline-block rounded-md bg-green-50 px-2 py-0.5 text-xs font-semibold text-green-700">You save {off}% · ₹{(c!.strike - c!.price).toLocaleString('en-IN')}</p>}
        <p className="mt-2 text-[11px] leading-snug text-ink-400">On twin sharing, {nights}N. Final price depends on date, departure city and room configuration. GST & TCS as applicable.</p>
        {!form ? (
          <div className="mt-5 grid gap-2">
            <button onClick={() => setForm(true)} className="btn btn-primary !py-3">Enquire now</button>
            <a href={waLink(`Hi Travel Bellz, I'm interested in "${name}" (${id}). Please share prices and dates.`)} target="_blank" rel="noopener" className="btn btn-wa !py-3"><Icon name="whatsapp" size={17} /> Get quote on WhatsApp</a>
            <Link href={`/plan-my-trip?from=${id}`} className="btn btn-ghost !py-3"><Icon name="sliders" size={16} /> Customise this trip</Link>
          </div>
        ) : (
          <div className="mt-5 border-t border-line pt-5"><EnquiryForm compact title="" context={`${name} (${id}) · ${c?.label}`} /></div>
        )}
      </div>
      <div className="grid grid-cols-3 border-t border-line bg-mist text-center text-[11px] text-ink-500">
        {[['shield', 'Thomas Cook operated'], ['clock', 'Reply in 2 hrs'], ['pin', 'Panchkula office']].map(([ic, l]) => (
          <span key={l} className="flex flex-col items-center gap-1 px-2 py-3"><Icon name={ic} size={16} className="text-brand-500" />{l}</span>
        ))}
      </div>
    </div>
  );
}
