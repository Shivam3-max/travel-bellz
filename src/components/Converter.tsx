'use client';
import { useMemo, useState } from 'react';
import Icon from './Icon';
type Rate = { code: string; name: string; flag: string; inr: number };

export default function Converter({ dark = false, rates, updated }: { dark?: boolean; rates: Rate[]; updated: string }) {
  const RATES = rates.length ? rates : [{ code: 'USD', name: 'US Dollar', flag: '🇺🇸', inr: 0 }];
  const RATES_UPDATED = updated;
  const [code, setCode] = useState('USD');
  const [amt, setAmt] = useState('1000');
  const [dir, setDir] = useState<'buy' | 'sell'>('buy');
  const r = RATES.find((x) => x.code === code) || RATES[0];
  const value = useMemo(() => {
    const n = parseFloat(amt.replace(/,/g, '')) || 0;
    return dir === 'buy' ? n * r.inr : n / r.inr;
  }, [amt, r, dir]);
  const fmt = (n: number, cur: string) => (cur === 'INR' ? '₹' + Math.round(n).toLocaleString('en-IN') : n.toLocaleString('en-IN', { maximumFractionDigits: 2 }) + ' ' + cur);

  return (
    <div className={`rounded-2xl p-5 ${dark ? 'bg-white/10 text-white ring-1 ring-white/15' : 'card'}`}>
      <div className="mb-4 flex items-center justify-between">
        <p className="font-display font-semibold">Currency converter</p>
        <div className={`flex rounded-full p-0.5 text-xs font-semibold ${dark ? 'bg-white/10' : 'bg-mist'}`}>
          {(['buy', 'sell'] as const).map((d) => (
            <button key={d} onClick={() => setDir(d)} className={`rounded-full px-3 py-1 ${dir === d ? (dark ? 'bg-white text-brand-800' : 'bg-white text-brand-700 shadow-sm') : ''}`}>{d === 'buy' ? 'Foreign → ₹' : '₹ → Foreign'}</button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-[1fr_auto] gap-2">
        <input value={amt} onChange={(e) => setAmt(e.target.value)} inputMode="decimal" aria-label="Amount" className={`input !text-lg font-semibold ${dark ? '!border-white/20 !bg-white/10 !text-white' : ''}`} />
        {dir === 'buy' ? (
          <select value={code} onChange={(e) => setCode(e.target.value)} aria-label="Currency" className={`input !w-auto font-semibold ${dark ? '!border-white/20 !bg-white/10 !text-white [&>option]:text-ink-900' : ''}`}>
            {RATES.map((x) => <option key={x.code} value={x.code}>{x.flag} {x.code}</option>)}
          </select>
        ) : <span className={`input !w-auto font-semibold ${dark ? '!border-white/20 !bg-white/10' : ''}`}>₹ INR</span>}
      </div>
      <div className="my-3 flex items-center gap-2 text-xs opacity-70"><Icon name="arrow" size={14} className="rotate-90" /> at indicative rate 1 {code} = ₹{r.inr}</div>
      <div className="grid grid-cols-[1fr_auto] gap-2">
        <div className={`rounded-xl px-4 py-3 font-display text-2xl font-bold ${dark ? 'bg-white text-brand-800' : 'bg-brand-50 text-brand-800'}`}>{dir === 'buy' ? fmt(value, 'INR') : fmt(value, code)}</div>
        {dir === 'sell' && (
          <select value={code} onChange={(e) => setCode(e.target.value)} aria-label="Currency" className={`input !w-auto font-semibold ${dark ? '!border-white/20 !bg-white/10 !text-white [&>option]:text-ink-900' : ''}`}>
            {RATES.map((x) => <option key={x.code} value={x.code}>{x.flag} {x.code}</option>)}
          </select>
        )}
      </div>
      <p className="mt-3 text-[11px] leading-snug opacity-70">Indicative rates as of {RATES_UPDATED}. Final rate is confirmed at the time of booking and includes applicable GST.</p>
    </div>
  );
}
