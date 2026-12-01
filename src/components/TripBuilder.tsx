'use client';
import { useState } from 'react';
import Icon from './Icon';
import { useSite } from '@/components/SiteContext';

const STYLES = [['relaxed', 'Relaxed', 'sun'], ['sightseeing', 'Sightseeing', 'camera'], ['adventure', 'Adventure', 'mountain'], ['romantic', 'Romantic', 'heart'], ['spiritual', 'Spiritual', 'temple'], ['wildlife', 'Wildlife', 'paw'], ['shopping', 'Shopping & city', 'tag'], ['food', 'Food & culture', 'meal']] as const;
const HOTELS = [['3', '3-star · value'], ['4', '4-star · comfort'], ['5', '5-star · luxury'], ['mix', 'Mix it up']] as const;
const BUDGETS = ['Under ₹30,000', '₹30,000 – ₹60,000', '₹60,000 – ₹1 lakh', '₹1 – 2 lakh', '₹2 – 4 lakh', 'Above ₹4 lakh'];
const ADDONS = [['visa', 'Visa assistance', 'passport'], ['forex', 'Forex / currency card', 'currency'], ['insurance', 'Travel insurance', 'shield'], ['air', 'Air tickets', 'plane'], ['transfers', 'Private transfers', 'car'], ['guide', 'English / Hindi guide', 'user']] as const;
const SUGGEST = ['Kashmir', 'Kerala', 'Ladakh', 'Andaman', 'Rajasthan', 'Sikkim', 'Dubai', 'Bali', 'Thailand', 'Singapore', 'Maldives', 'Switzerland', 'Europe', 'Japan', 'Vietnam', 'Australia'];

type State = { to: string[]; month: string; flexible: boolean; nights: number; adults: number; kids: number; seniors: number; from: string; style: string[]; hotel: string; budget: string; addons: string[]; name: string; phone: string; email: string; notes: string };

export default function TripBuilder({ init }: { init: { to?: string; month?: string; pax?: string; fromPkg?: string } }) {
  const { wa: waLink } = useSite();
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const [err, setErr] = useState('');
  const [toInput, setToInput] = useState('');
  const [s, setS] = useState<State>({
    to: init.to ? [init.to] : [], month: init.month || '', flexible: false, nights: 6,
    adults: init.pax?.startsWith('1') ? 1 : 2, kids: init.pax?.includes('kid') ? 1 : 0, seniors: 0, from: 'Chandigarh',
    style: [], hotel: '4', budget: '', addons: ['visa', 'forex'], name: '', phone: '', email: '', notes: init.fromPkg ? `Based on package: ${init.fromPkg}. Changes I’d like: ` : '',
  });
  const up = (p: Partial<State>) => setS((o) => ({ ...o, ...p }));
  const toggle = (k: 'style' | 'addons' | 'to', v: string) => setS((o) => ({ ...o, [k]: o[k].includes(v) ? o[k].filter((x) => x !== v) : [...o[k], v] }));
  const steps = ['Destination', 'Dates', 'Travellers', 'Style', 'Budget', 'Contact'];
  const canNext = [s.to.length > 0, !!s.month || s.flexible, s.adults > 0, true, !!s.budget, true][step];

  const summary = `Tailor-made trip request
Destinations: ${s.to.join(', ')}
When: ${s.month || 'Flexible'}${s.flexible ? ' (flexible)' : ''}, ${s.nights} nights
Travellers: ${s.adults} adults${s.kids ? `, ${s.kids} children` : ''}${s.seniors ? `, ${s.seniors} seniors` : ''} from ${s.from}
Style: ${s.style.join(', ') || 'Open'} · Hotels: ${HOTELS.find((h) => h[0] === s.hotel)?.[1]}
Budget per person: ${s.budget}
Add-ons: ${s.addons.map((a) => ADDONS.find((x) => x[0] === a)?.[1]).join(', ') || 'None'}
${s.notes ? 'Notes: ' + s.notes : ''}`;

  async function submit() {
    if (!s.name.trim()) return setErr('Please add your name.');
    if (!/^[6-9]\d{9}$/.test(s.phone.replace(/\D/g, '').slice(-10))) return setErr('Please enter a valid 10-digit mobile number.');
    setErr('');
    let ok = false;
    try {
      const r = await fetch('/api/enquiry', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind: 'tailor-made', name: s.name, phone: s.phone, email: s.email, message: summary, page: '/plan-my-trip' }) });
      ok = r.ok && (await r.json().catch(() => ({}))).ok === true;
    } catch {}
    // only show the success screen once the plan is really saved
    if (ok) setDone(true);
    else setErr('send-failed');
  }

  if (done) {
    return (
      <div className="card p-8 text-center md:p-12">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-green-50 text-green-600"><Icon name="check" size={32} strokeWidth={2.4} /></span>
        <h2 className="mt-5 font-display text-2xl font-bold">Your trip request is in, {s.name.split(' ')[0]}!</h2>
        <p className="mx-auto mt-2 max-w-md text-ink-500">A Travel Bellz planner will call you within working hours and send a day-by-day plan with prices within 24 hours.</p>
        <pre className="mx-auto mt-6 max-w-md whitespace-pre-wrap rounded-2xl bg-mist p-4 text-left text-xs text-ink-700">{summary}</pre>
        <a href={waLink(`Hi Travel Bellz, I'm ${s.name}.\n${summary}`)} target="_blank" rel="noopener" className="btn btn-wa mt-6"><Icon name="whatsapp" size={17} /> Send this on WhatsApp too</a>
      </div>
    );
  }

  const Counter = ({ label, sub, k, min = 0 }: { label: string; sub: string; k: 'adults' | 'kids' | 'seniors'; min?: number }) => (
    <div className="flex items-center justify-between rounded-2xl border border-line p-4">
      <span><span className="block font-semibold">{label}</span><span className="text-xs text-ink-500">{sub}</span></span>
      <span className="flex items-center gap-3">
        <button type="button" aria-label={`Fewer ${label}`} onClick={() => up({ [k]: Math.max(min, s[k] - 1) })} className="grid h-9 w-9 place-items-center rounded-full border border-line text-lg hover:border-brand-300">−</button>
        <span className="w-5 text-center font-display text-lg font-semibold">{s[k]}</span>
        <button type="button" aria-label={`More ${label}`} onClick={() => up({ [k]: Math.min(30, s[k] + 1) })} className="grid h-9 w-9 place-items-center rounded-full border border-line text-lg hover:border-brand-300">+</button>
      </span>
    </div>
  );

  return (
    <div className="card overflow-hidden">
      {/* progress */}
      <div className="border-b border-line bg-mist px-5 py-4 md:px-8">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          {steps.map((l, i) => (
            <button key={l} type="button" onClick={() => i < step && setStep(i)} className={`flex shrink-0 items-center gap-2 text-xs font-semibold ${i === step ? 'text-brand-700' : i < step ? 'text-ink-700' : 'text-ink-400'}`}>
              <span className={`grid h-6 w-6 place-items-center rounded-full text-[11px] ${i < step ? 'bg-brand-600 text-white' : i === step ? 'bg-white text-brand-700 ring-2 ring-brand-600' : 'bg-white text-ink-400 ring-1 ring-line'}`}>{i < step ? <Icon name="check" size={12} strokeWidth={3} /> : i + 1}</span>
              {l}{i < steps.length - 1 && <span className="ml-1 h-px w-5 bg-line" />}
            </button>
          ))}
        </div>
      </div>

      <div className="min-h-[360px] p-5 md:p-8">
        {step === 0 && (
          <div>
            <h2 className="font-display text-2xl font-bold">Where would you like to go?</h2>
            <p className="mt-1 text-sm text-ink-500">Add one or more places — a country, a state or a city.</p>
            <form onSubmit={(e) => { e.preventDefault(); if (toInput.trim()) { toggle('to', toInput.trim()); setToInput(''); } }} className="mt-5 flex gap-2">
              <input value={toInput} onChange={(e) => setToInput(e.target.value)} className="input !py-3" placeholder="Type a destination and press Enter" aria-label="Destination" />
              <button className="btn btn-primary">Add</button>
            </form>
            {s.to.length > 0 && <div className="mt-4 flex flex-wrap gap-2">{s.to.map((t) => <button key={t} onClick={() => toggle('to', t)} className="chip chip-active">{t} <Icon name="x" size={12} /></button>)}</div>}
            <p className="mb-2 mt-6 text-xs font-semibold uppercase tracking-wider text-ink-400">Popular ideas</p>
            <div className="flex flex-wrap gap-2">{SUGGEST.filter((x) => !s.to.includes(x)).map((x) => <button key={x} onClick={() => toggle('to', x)} className="chip hover:border-brand-300 hover:text-brand-700">+ {x}</button>)}</div>
          </div>
        )}
        {step === 1 && (
          <div>
            <h2 className="font-display text-2xl font-bold">When, and for how long?</h2>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <div>
                <label className="label" htmlFor="month">Travel month</label>
                <select id="month" value={s.month} onChange={(e) => up({ month: e.target.value })} className="input !py-3">
                  <option value="">Select a month</option>
                  {['Dec 2026', 'Jan 2027', 'Feb 2027', 'Mar 2027', 'Apr 2027', 'May 2027', 'Jun 2027', 'Jul 2027', 'Aug 2027', 'Sep 2027', 'Oct 2027', 'Nov 2027'].map((m) => <option key={m}>{m}</option>)}
                </select>
                <label className="mt-3 flex items-center gap-2 text-sm"><input type="checkbox" checked={s.flexible} onChange={(e) => up({ flexible: e.target.checked })} className="h-4 w-4 accent-brand-600" /> My dates are flexible</label>
              </div>
              <div>
                <label className="label" htmlFor="nights">Number of nights: <b className="text-brand-700">{s.nights}</b></label>
                <input id="nights" type="range" min={2} max={21} value={s.nights} onChange={(e) => up({ nights: +e.target.value })} className="mt-3 w-full accent-brand-600" />
                <div className="mt-1 flex justify-between text-xs text-ink-400"><span>2</span><span>7</span><span>14</span><span>21</span></div>
              </div>
            </div>
          </div>
        )}
        {step === 2 && (
          <div>
            <h2 className="font-display text-2xl font-bold">Who’s travelling?</h2>
            <div className="mt-5 grid gap-3 md:grid-cols-3">
              <Counter label="Adults" sub="12–59 years" k="adults" min={1} />
              <Counter label="Children" sub="Under 12" k="kids" />
              <Counter label="Seniors" sub="60+ years" k="seniors" />
            </div>
            <label className="label mt-5" htmlFor="from">Starting from</label>
            <select id="from" value={s.from} onChange={(e) => up({ from: e.target.value })} className="input !py-3 md:max-w-xs">
              {['Chandigarh', 'Delhi', 'Amritsar', 'Ludhiana', 'Mumbai', 'Bengaluru', 'Other city'].map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
        )}
        {step === 3 && (
          <div>
            <h2 className="font-display text-2xl font-bold">How do you like to travel?</h2>
            <p className="mt-1 text-sm text-ink-500">Pick as many as you like.</p>
            <div className="mt-5 grid grid-cols-2 gap-2 md:grid-cols-4">
              {STYLES.map(([k, l, ic]) => (
                <button key={k} type="button" onClick={() => toggle('style', k)} className={`flex flex-col items-center gap-2 rounded-2xl border p-4 text-sm font-semibold transition ${s.style.includes(k) ? 'border-brand-600 bg-brand-50 text-brand-800' : 'border-line hover:border-brand-300'}`}>
                  <Icon name={ic} size={22} className={s.style.includes(k) ? 'text-brand-600' : 'text-ink-400'} /> {l}
                </button>
              ))}
            </div>
            <p className="label mt-6">Hotel preference</p>
            <div className="flex flex-wrap gap-2">{HOTELS.map(([k, l]) => <button key={k} type="button" onClick={() => up({ hotel: k })} className={`chip !py-2 ${s.hotel === k ? 'chip-active' : ''}`}>{l}</button>)}</div>
          </div>
        )}
        {step === 4 && (
          <div>
            <h2 className="font-display text-2xl font-bold">Budget & extras</h2>
            <p className="label mt-5">Budget per person (excluding flights)</p>
            <div className="grid grid-cols-2 gap-2 md:grid-cols-3">{BUDGETS.map((b) => <button key={b} type="button" onClick={() => up({ budget: b })} className={`rounded-xl border px-3 py-3 text-sm font-semibold ${s.budget === b ? 'border-brand-600 bg-brand-50 text-brand-800' : 'border-line hover:border-brand-300'}`}>{b}</button>)}</div>
            <p className="label mt-6">Add to my plan</p>
            <div className="grid gap-2 md:grid-cols-3">
              {ADDONS.map(([k, l, ic]) => (
                <label key={k} className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm ${s.addons.includes(k) ? 'border-brand-600 bg-brand-50' : 'border-line'}`}>
                  <input type="checkbox" checked={s.addons.includes(k)} onChange={() => toggle('addons', k)} className="h-4 w-4 accent-brand-600" />
                  <Icon name={ic} size={17} className="text-brand-600" /> {l}
                </label>
              ))}
            </div>
          </div>
        )}
        {step === 5 && (
          <div className="grid gap-6 md:grid-cols-[1fr_0.9fr]">
            <div>
              <h2 className="font-display text-2xl font-bold">Where should we send your plan?</h2>
              <div className="mt-5 grid gap-3">
                <div><label className="label" htmlFor="tn">Full name</label><input id="tn" value={s.name} onChange={(e) => up({ name: e.target.value })} className="input" autoComplete="name" /></div>
                <div><label className="label" htmlFor="tp">Mobile number</label><input id="tp" value={s.phone} onChange={(e) => up({ phone: e.target.value })} className="input" inputMode="tel" autoComplete="tel" placeholder="10-digit mobile" /></div>
                <div><label className="label" htmlFor="te">Email (optional)</label><input id="te" type="email" value={s.email} onChange={(e) => up({ email: e.target.value })} className="input" autoComplete="email" /></div>
                <div><label className="label" htmlFor="tno">Anything else?</label><textarea id="tno" rows={3} value={s.notes} onChange={(e) => up({ notes: e.target.value })} className="input resize-none" placeholder="Anniversary, dietary needs, must-see places…" /></div>
              </div>
              {err && <p role="alert" className="mt-3 text-sm font-medium text-coral-500">{err === 'send-failed' ? <>Sorry, we couldn’t send your plan just now. Please try again, or <a href={waLink(`Hi Travel Bellz, I'm ${s.name}.
${summary}`)} target="_blank" rel="noopener" className="underline">send it on WhatsApp</a>.</> : err}</p>}
            </div>
            <div className="rounded-2xl bg-mist p-5">
              <p className="font-display font-semibold">Your trip</p>
              <dl className="mt-3 space-y-2.5 text-sm">
                {[['Destinations', s.to.join(', ')], ['When', `${s.month || 'Flexible'} · ${s.nights} nights`], ['Travellers', `${s.adults} adults${s.kids ? `, ${s.kids} kids` : ''}${s.seniors ? `, ${s.seniors} seniors` : ''}`], ['From', s.from], ['Style', s.style.join(', ') || 'Open'], ['Hotels', HOTELS.find((h) => h[0] === s.hotel)?.[1]], ['Budget', s.budget], ['Add-ons', s.addons.length ? s.addons.map((a) => ADDONS.find((x) => x[0] === a)?.[1]).join(', ') : 'None']].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4"><dt className="text-ink-500">{k}</dt><dd className="text-right font-medium">{v}</dd></div>
                ))}
              </dl>
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between border-t border-line px-5 py-4 md:px-8">
        <button type="button" onClick={() => setStep((x) => Math.max(0, x - 1))} className={`btn btn-ghost ${step === 0 ? 'invisible' : ''}`}>Back</button>
        {step < steps.length - 1 ? (
          <button type="button" disabled={!canNext} onClick={() => setStep((x) => x + 1)} className="btn btn-primary disabled:opacity-40">Continue <Icon name="arrow" size={16} /></button>
        ) : (
          <button type="button" onClick={submit} className="btn btn-sun">Get my tailor-made plan</button>
        )}
      </div>
    </div>
  );
}
