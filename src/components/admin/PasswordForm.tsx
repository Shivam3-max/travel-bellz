'use client';
import { useActionState } from 'react';
import { changePasswordAction } from '@/lib/admin/auth-actions';
import { inputCls } from './ui';

export default function PasswordForm() {
  const [state, action, pending] = useActionState(changePasswordAction, {});
  return (
    <form action={action} className="space-y-3">
      <label className="block"><span className="mb-1.5 block text-xs font-semibold text-slate-600">Current password</span><input name="current" type="password" required className={inputCls} autoComplete="current-password" /></label>
      <label className="block"><span className="mb-1.5 block text-xs font-semibold text-slate-600">New password</span><input name="password" type="password" required minLength={10} className={inputCls} autoComplete="new-password" /></label>
      <label className="block"><span className="mb-1.5 block text-xs font-semibold text-slate-600">Confirm new password</span><input name="confirm" type="password" required className={inputCls} autoComplete="new-password" /></label>
      {state?.error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>}
      {state?.ok && <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">Password changed.</p>}
      <button disabled={pending} className="rounded-lg bg-[#2b3a63] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{pending ? 'Saving…' : 'Change password'}</button>
    </form>
  );
}
