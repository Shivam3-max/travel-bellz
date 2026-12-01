'use client';
import { useActionState } from 'react';
import { loginAction, setupAction } from '@/lib/admin/auth-actions';

const input = 'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10';

export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState(loginAction, {});
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next || '/admin'} />
      <div><label className="mb-1.5 block text-xs font-semibold text-slate-600" htmlFor="email">Email</label><input id="email" name="email" type="email" required autoComplete="username" className={input} defaultValue={state?.email} /></div>
      <div><label className="mb-1.5 block text-xs font-semibold text-slate-600" htmlFor="password">Password</label><input id="password" name="password" type="password" required autoComplete="current-password" className={input} /></div>
      {state?.error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>}
      <button disabled={pending} className="w-full rounded-xl bg-[#2b3a63] py-3 text-sm font-semibold text-white hover:bg-[#1d2847] disabled:opacity-60">{pending ? 'Signing in…' : 'Sign in'}</button>
    </form>
  );
}

export function SetupForm() {
  const [state, action, pending] = useActionState(setupAction, {});
  return (
    <form action={action} className="space-y-4">
      <div><label className="mb-1.5 block text-xs font-semibold text-slate-600" htmlFor="name">Your name</label><input id="name" name="name" required className={input} autoComplete="name" defaultValue={state?.name} /></div>
      <div><label className="mb-1.5 block text-xs font-semibold text-slate-600" htmlFor="email">Email (used to sign in)</label><input id="email" name="email" type="email" required className={input} autoComplete="username" defaultValue={state?.email} /></div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div><label className="mb-1.5 block text-xs font-semibold text-slate-600" htmlFor="password">Password</label><input id="password" name="password" type="password" required minLength={10} className={input} autoComplete="new-password" /></div>
        <div><label className="mb-1.5 block text-xs font-semibold text-slate-600" htmlFor="confirm">Confirm</label><input id="confirm" name="confirm" type="password" required className={input} autoComplete="new-password" /></div>
      </div>
      <p className="text-xs text-slate-500">At least 10 characters, with letters and numbers.</p>
      {state?.error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>}
      <button disabled={pending} className="w-full rounded-xl bg-[#2b3a63] py-3 text-sm font-semibold text-white hover:bg-[#1d2847] disabled:opacity-60">{pending ? 'Creating…' : 'Create super admin'}</button>
    </form>
  );
}
