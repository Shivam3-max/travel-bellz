'use client';
import Link from 'next/link';
import Icon from './Icon';
import { useStore, type MiniPkg } from './Store';

export function WishButton({ p, className = '' }: { p: MiniPkg; className?: string }) {
  const { isWished, toggleWish } = useStore();
  const on = isWished(p.id);
  return (
    <button
      type="button"
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleWish(p); }}
      aria-label={on ? 'Remove from wishlist' : 'Save to wishlist'}
      aria-pressed={on}
      className={`grid h-9 w-9 place-items-center rounded-full bg-white/95 shadow-sm backdrop-blur transition hover:scale-105 ${on ? 'text-coral-500' : 'text-ink-700'} ${className}`}
    >
      <Icon name="heart" size={17} fill={on ? 'currentColor' : 'none'} />
    </button>
  );
}

export function CompareToggle({ p }: { p: MiniPkg }) {
  const { isCompared, toggleCompare } = useStore();
  const on = isCompared(p.id);
  return (
    <label className="flex cursor-pointer select-none items-center gap-1.5 text-xs font-medium text-ink-500 hover:text-brand-700" onClick={(e) => e.stopPropagation()}>
      <input type="checkbox" checked={on} onChange={() => toggleCompare(p)} className="h-3.5 w-3.5 accent-brand-600" />
      Compare
    </label>
  );
}

export function CompareBar() {
  const { compare, clearCompare, toggleCompare } = useStore();
  if (!compare.length) return null;
  return (
    <div className="fixed inset-x-0 bottom-[68px] z-40 px-3 md:bottom-5">
      <div className="mx-auto flex max-w-3xl items-center gap-3 rounded-2xl border border-line bg-white p-3 shadow-lift">
        <div className="flex flex-1 gap-2 overflow-x-auto no-scrollbar">
          {compare.map((c) => (
            <span key={c.id} className="flex shrink-0 items-center gap-1.5 rounded-full bg-brand-50 py-1 pl-3 pr-1.5 text-xs font-medium text-brand-800">
              <span className="max-w-[140px] truncate">{c.name}</span>
              <button onClick={() => toggleCompare(c)} aria-label={`Remove ${c.name}`} className="grid h-5 w-5 place-items-center rounded-full hover:bg-brand-100"><Icon name="x" size={12} /></button>
            </span>
          ))}
          {compare.length < 3 && <span className="shrink-0 self-center text-xs text-ink-400">Add up to {3 - compare.length} more</span>}
        </div>
        <button onClick={clearCompare} className="text-xs font-medium text-ink-500 hover:text-ink-900">Clear</button>
        <Link href="/compare" className={`btn btn-primary !py-2 text-xs ${compare.length < 2 ? 'pointer-events-none opacity-50' : ''}`}>Compare {compare.length}</Link>
      </div>
    </div>
  );
}

export function ShareButton({ title }: { title: string }) {
  return (
    <button
      type="button"
      onClick={async () => {
        const url = location.href;
        try { if (navigator.share) await navigator.share({ title, url }); else { await navigator.clipboard.writeText(url); alert('Link copied'); } } catch {}
      }}
      className="btn btn-ghost !px-3 !py-2 text-xs"
    >
      <Icon name="share" size={15} /> Share
    </button>
  );
}
