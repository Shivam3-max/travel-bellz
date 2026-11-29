'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import Icon from '@/components/Icon';
import { LogoMark } from '@/components/Logo';

export type NavItem = { href: string; label: string; icon: string; group: string; badge?: number };

export default function Sidebar({ items, user, logout }: { items: NavItem[]; user: { name: string; role: string }; logout: () => Promise<void> }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  const groups = [...new Set(items.map((i) => i.group))];
  const active = (h: string) => (h === '/admin' ? path === '/admin' : path.startsWith(h));
  const nav = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center px-5"><Link href="/admin"><LogoMark color="#ffffff" height={34} /></Link></div>
      <nav className="flex-1 overflow-y-auto px-3 pb-4" aria-label="Admin">
        {groups.map((g) => (
          <div key={g} className="mt-4">
            <p className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/40">{g}</p>
            {items.filter((i) => i.group === g).map((i) => (
              <Link key={i.href} href={i.href} className={`flex items-center gap-3 rounded-lg px-3 py-2 text-[13.5px] font-medium transition ${active(i.href) ? 'bg-white/12 text-white' : 'text-white/70 hover:bg-white/6 hover:text-white'}`}>
                <Icon name={i.icon} size={17} /> <span className="flex-1">{i.label}</span>
                {i.badge ? <span className="rounded-full bg-amber-400 px-1.5 text-[10px] font-bold text-slate-900">{i.badge}</span> : null}
              </Link>
            ))}
          </div>
        ))}
      </nav>
      <div className="border-t border-white/10 p-3">
        <Link href="/admin/profile" className="flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-white/6">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-amber-400 text-xs font-bold text-slate-900">{user.name.split(' ').map((x) => x[0]).slice(0, 2).join('').toUpperCase()}</span>
          <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-white">{user.name}</span><span className="block text-[11px] text-white/50">{user.role}</span></span>
        </Link>
        <div className="mt-1 flex gap-1">
          <Link href="/" target="_blank" className="flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs text-white/60 hover:bg-white/6 hover:text-white"><Icon name="globe" size={14} /> View site</Link>
          <form action={logout} className="flex-1"><button className="flex w-full items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs text-white/60 hover:bg-white/6 hover:text-white"><Icon name="arrow" size={14} /> Sign out</button></form>
        </div>
      </div>
    </div>
  );
  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 bg-[#1d2847] lg:block">{nav}</aside>
      <div className="sticky top-0 z-40 flex h-14 items-center justify-between bg-[#1d2847] px-4 lg:hidden">
        <LogoMark color="#ffffff" height={28} />
        <button onClick={() => setOpen(true)} className="grid h-9 w-9 place-items-center rounded-lg text-white hover:bg-white/10" aria-label="Open menu"><Icon name="menu" size={20} /></button>
      </div>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-slate-900/50" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 bg-[#1d2847]">{nav}</aside>
        </div>
      )}
    </>
  );
}
