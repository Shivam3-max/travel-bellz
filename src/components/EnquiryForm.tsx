'use client';
import { useState } from 'react';
import Icon from './Icon';
import { useSite } from '@/components/SiteContext';

type Kind = 'holiday' | 'visa' | 'forex' | 'corporate' | 'insurance' | 'general';

export default function EnquiryForm({ kind = 'holiday', context = '', title = 'Get a free quote', sub, compact = false, extra }: { kind?: Kind; context?: string; title?: string; sub?: string; compact?: boolean; extra?: React.ReactNode }) {
  const { wa: waLink } = useSite();
  const [sent, setSent] = useState<null | Record<string, string>>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [failed, setFailed] = useState('');

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = Object.fromEntries(new FormData(e.currentTarget).entries()) as Record<string, string>;
    if (!/^[6-9]\d{9}$/.test((fd.phone || '').replace(/\D/g, '').slice(-10))) { setErr('Please enter a valid 10-digit mobile number.'); return; }
    setErr(''); setFailed(''); setBusy(true);
    let ok = false;
    try {
      const r = await fetch('/api/enquiry', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind, context, ...fd, page: location.pathname }) });
      ok = r.ok && (await r.json().catch(() => ({}))).ok === true;
    } catch {}
    setBusy(false);
    // only thank the visitor once the enquiry is really saved; otherwise keep their details and offer WhatsApp
    if (ok) setSent(fd);
    else setFailed(`Hi Travel Bellz, I'm ${fd.name}. ${context ? `Enquiry: ${context}. ` : ''}Please call me on ${fd.phone}. ${fd.message || ''}`);
  }

  if (sent) {
    const msg = `Hi Travel Bellz, I'm ${sent.name}. ${context ? `Enquiry: ${context}. ` : ''}${sent.when ? `Travel: ${sent.when}. ` : ''}${sent.pax ? `Travellers: ${sent.pax}. ` : ''}${sent.message || ''}`;
    return (
      <div className="text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-green-50 text-green-600"><Icon name="check" size={28} strokeWidth={2.4} /></span>
        <p className="mt-4 font-display text-lg font-semibold">Thank you, {sent.name.split(' ')[0]}!</p>
        <p className="mt-1 text-sm text-ink-500">A Travel Bellz planner will call you on {sent.phone} within working hours.</p>
        <a href={waLink(msg)} target="_blank" rel="noopener" className="btn btn-wa mt-5 w-full"><Icon name="whatsapp" size={17} /> Continue on WhatsApp</a>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      {title && <p className="font-display text-lg font-semibold text-ink-900">{title}</p>}
      {sub && <p className="-mt-1 text-sm text-ink-500">{sub}</p>}
      <div className={compact ? 'space-y-3' : 'grid gap-3 sm:grid-cols-2'}>
        <div><label className="label" htmlFor={`n-${kind}`}>Full name</label><input id={`n-${kind}`} name="name" required className="input" placeholder="Your name" autoComplete="name" /></div>
        <div><label className="label" htmlFor={`p-${kind}`}>Mobile number</label><input id={`p-${kind}`} name="phone" required className="input" placeholder="10-digit mobile" inputMode="tel" autoComplete="tel" /></div>
        {!compact && <div><label className="label" htmlFor={`e-${kind}`}>Email (optional)</label><input id={`e-${kind}`} name="email" type="email" className="input" placeholder="you@email.com" autoComplete="email" /></div>}
        {kind === 'holiday' && (
          <>
            <div><label className="label" htmlFor={`w-${kind}`}>When are you travelling?</label><input id={`w-${kind}`} name="when" className="input" placeholder="e.g. Dec 2026" /></div>
            <div><label className="label" htmlFor={`x-${kind}`}>Travellers</label>
              <select id={`x-${kind}`} name="pax" className="input" defaultValue="2 adults">
                {['1 adult', '2 adults', '2 adults + 1 child', '2 adults + 2 children', 'Family of 5–6', 'Group of 7+'].map((o) => <option key={o}>{o}</option>)}
              </select>
            </div>
          </>
        )}
        {kind === 'visa' && (
          <div><label className="label" htmlFor="vtype">Visa type</label>
            <select id="vtype" name="visaType" className="input">{['Tourist', 'Business', 'Student', 'Visit family', 'Transit', 'Not sure'].map((o) => <option key={o}>{o}</option>)}</select>
          </div>
        )}
        {kind === 'forex' && (
          <div><label className="label" htmlFor="fx">I want to</label>
            <select id="fx" name="fxNeed" className="input">{['Buy foreign currency', 'Get / reload a forex card', 'Sell foreign currency', 'Send money abroad', 'Student forex (fees, living)'].map((o) => <option key={o}>{o}</option>)}</select>
          </div>
        )}
        {kind === 'corporate' && (
          <>
            <div><label className="label" htmlFor="co">Company</label><input id="co" name="company" className="input" placeholder="Company name" /></div>
            <div><label className="label" htmlFor="need">Requirement</label>
              <select id="need" name="need" className="input">{['Business travel management', 'Offsite / conference', 'Incentive trip', 'Event / exhibition', 'Visa & forex for staff'].map((o) => <option key={o}>{o}</option>)}</select>
            </div>
          </>
        )}
      </div>
      {!compact && <div><label className="label" htmlFor={`m-${kind}`}>Anything else? (optional)</label><textarea id={`m-${kind}`} name="message" rows={3} className="input resize-none" placeholder="Budget, hotel preference, special occasions…" /></div>}
      {extra}
      {err && <p className="text-xs font-medium text-coral-500">{err}</p>}
      {failed && (
        <p role="alert" className="rounded-lg bg-coral-50 p-3 text-xs font-medium text-coral-500">
          Sorry, we couldn’t send your request just now. Please try again, or{' '}
          <a href={waLink(failed)} target="_blank" rel="noopener" className="underline">message us on WhatsApp</a>.
        </p>
      )}
      <button disabled={busy} className="btn btn-primary w-full !py-3">{busy ? 'Sending…' : 'Request a callback'}</button>
      <p className="text-center text-[11px] text-ink-400">No spam. A planner calls you back — usually within 2 working hours.</p>
    </form>
  );
}
