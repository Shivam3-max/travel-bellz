import Link from 'next/link';
import Icon from '@/components/Icon';

export const inputCls = 'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 disabled:bg-slate-50';
export const btn = 'inline-flex items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-semibold transition disabled:opacity-50';
export const btnPrimary = `${btn} bg-[#2b3a63] text-white hover:bg-[#1d2847]`;
export const btnGhost = `${btn} border border-slate-200 bg-white text-slate-700 hover:bg-slate-50`;
export const btnDanger = `${btn} border border-red-200 bg-white text-red-600 hover:bg-red-50`;

export function PageHeader({ title, sub, children, back }: { title: string; sub?: string; children?: React.ReactNode; back?: [string, string] }) {
  return (
    <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
      <div>
        {back && <Link href={back[1]} className="mb-2 inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900"><Icon name="chevron" size={12} className="rotate-180" /> {back[0]}</Link>}
        <h1 className="font-display text-2xl font-bold text-slate-900">{title}</h1>
        {sub && <p className="mt-1 text-sm text-slate-500">{sub}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

export function Card({ title, sub, children, className = '', action }: { title?: string; sub?: string; children: React.ReactNode; className?: string; action?: React.ReactNode }) {
  return (
    <section className={`rounded-2xl border border-slate-200 bg-white ${className}`}>
      {(title || action) && (
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-3.5">
          <div><h2 className="text-sm font-semibold text-slate-900">{title}</h2>{sub && <p className="text-xs text-slate-500">{sub}</p>}</div>
          {action}
        </div>
      )}
      <div className="p-5">{children}</div>
    </section>
  );
}

export function Stat({ label, value, sub, icon, tone = 'blue', href }: { label: string; value: string | number; sub?: string; icon: string; tone?: 'blue' | 'green' | 'amber' | 'rose' | 'slate'; href?: string }) {
  const tones = { blue: 'bg-blue-50 text-blue-700', green: 'bg-emerald-50 text-emerald-700', amber: 'bg-amber-50 text-amber-700', rose: 'bg-rose-50 text-rose-700', slate: 'bg-slate-100 text-slate-700' };
  const inner = (
    <div className="flex items-start justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-slate-300">
      <div><p className="text-xs font-medium text-slate-500">{label}</p><p className="mt-1.5 font-display text-2xl font-bold text-slate-900">{value}</p>{sub && <p className="mt-1 text-xs text-slate-500">{sub}</p>}</div>
      <span className={`grid h-10 w-10 place-items-center rounded-xl ${tones[tone]}`}><Icon name={icon} size={19} /></span>
    </div>
  );
  return href ? <Link href={href}>{inner}</Link> : inner;
}

export function Badge({ children, tone = 'slate' }: { children: React.ReactNode; tone?: 'blue' | 'green' | 'amber' | 'rose' | 'slate' | 'violet' }) {
  const t = { blue: 'bg-blue-50 text-blue-700 ring-blue-600/15', green: 'bg-emerald-50 text-emerald-700 ring-emerald-600/15', amber: 'bg-amber-50 text-amber-800 ring-amber-600/20', rose: 'bg-rose-50 text-rose-700 ring-rose-600/15', slate: 'bg-slate-100 text-slate-700 ring-slate-500/15', violet: 'bg-violet-50 text-violet-700 ring-violet-600/15' };
  return <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${t[tone]}`}>{children}</span>;
}

export function Field({ label, hint, children, className = '' }: { label: string; hint?: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-xs font-semibold text-slate-600">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-[11px] text-slate-400">{hint}</span>}
    </label>
  );
}

export function Notice({ sp }: { sp: Record<string, string | undefined> }) {
  const msg = sp.saved ? 'Saved.' : sp.deleted ? 'Deleted.' : sp.created ? 'Created.' : sp.error ? decodeURIComponent(sp.error) : '';
  if (!msg) return null;
  return <div className={`mb-5 flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium ${sp.error ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-800'}`}><Icon name={sp.error ? 'info' : 'check'} size={16} /> {msg}</div>;
}

export function Empty({ title, sub, children }: { title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
      <p className="font-semibold text-slate-900">{title}</p>
      {sub && <p className="mt-1 max-w-md text-sm text-slate-500">{sub}</p>}
      {children && <div className="mt-4 flex gap-2">{children}</div>}
    </div>
  );
}

export function Pager({ page, pages, base }: { page: number; pages: number; base: string }) {
  if (pages <= 1) return null;
  const href = (p: number) => `${base}${base.includes('?') ? '&' : '?'}page=${p}`;
  return (
    <div className="mt-4 flex items-center justify-between text-sm text-slate-500">
      <span>Page {page} of {pages}</span>
      <div className="flex gap-2">
        {page > 1 && <Link href={href(page - 1)} className={btnGhost}>Previous</Link>}
        {page < pages && <Link href={href(page + 1)} className={btnGhost}>Next</Link>}
      </div>
    </div>
  );
}

export const fmtDate = (s?: string | null, time = true) => (s ? new Date(s).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', ...(time ? { hour: 'numeric', minute: '2-digit' } : {}) }) : '—');
export const ago = (s?: string | null) => {
  if (!s) return '—';
  const m = Math.round((Date.now() - new Date(s).getTime()) / 60000);
  if (m < 1) return 'just now'; if (m < 60) return `${m}m ago`; const h = Math.round(m / 60); if (h < 24) return `${h}h ago`; const d = Math.round(h / 24); return d < 30 ? `${d}d ago` : fmtDate(s, false);
};
export const qs = (sp: Record<string, string | undefined>, patch: Record<string, string | undefined>) => {
  const p = new URLSearchParams(Object.entries({ ...sp, ...patch }).filter(([k, v]) => v && !['saved', 'deleted', 'created', 'error', 'page'].includes(k)) as [string, string][]);
  if (patch.page) p.set('page', patch.page);
  const s = p.toString(); return s ? '?' + s : '';
};
