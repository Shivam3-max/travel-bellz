import { PageHeader, Card, Field, Notice, Badge, ago, inputCls } from '@/components/admin/ui';
import { Submit, ConfirmSubmit } from '@/components/admin/client';
import { requireUser, listUsers, ROLE_LABEL, PERMS } from '@/lib/auth';
import { all } from '@/lib/db';
import { createUser, updateUser, resetUserPassword, deleteUser, signOutEverywhere } from '@/lib/admin/system-actions';

export const metadata = { title: 'Staff & roles' };
const ROLE_NOTE = { super_admin: 'Everything, including staff, settings and data sync', manager: 'Leads, packages, banners, visa, forex and content', agent: 'Their own and unassigned leads only' };

export default async function Users({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const me = await requireUser('users');
  const sp = await searchParams;
  const users = listUsers();
  const leadCounts = new Map(all<{ assigned_to: number; n: number }>("SELECT assigned_to, COUNT(*) n FROM leads WHERE assigned_to IS NOT NULL AND status NOT IN ('won','lost') GROUP BY assigned_to").map((r) => [r.assigned_to, r.n]));
  const areas = Object.keys(PERMS);
  return (
    <>
      <PageHeader title="Staff & roles" sub="Give each team member their own login. Every change they make is recorded in the activity log." />
      <Notice sp={sp} />
      <div className="grid gap-6 xl:grid-cols-[1fr_1.5fr]">
        <div className="space-y-6">
          <Card title="Add a staff member">
            <form action={createUser} className="space-y-3">
              <Field label="Full name"><input name="name" required className={inputCls} /></Field>
              <Field label="Email (login)"><input name="email" type="email" required className={inputCls} autoComplete="off" /></Field>
              <Field label="Mobile"><input name="phone" className={inputCls} /></Field>
              <Field label="Role"><select name="role" defaultValue="agent" className={inputCls}>{Object.entries(ROLE_LABEL).map(([k, v]) => <option key={k} value={k}>{v} — {ROLE_NOTE[k as keyof typeof ROLE_NOTE]}</option>)}</select></Field>
              <Field label="Temporary password" hint="10+ characters with letters and numbers. Share it privately; they can change it under My profile."><input name="password" type="password" required minLength={10} className={inputCls} autoComplete="new-password" /></Field>
              <Submit>Create account</Submit>
            </form>
          </Card>
          <Card title="What each role can open">
            <div className="overflow-x-auto"><table className="w-full text-xs">
              <thead><tr className="text-left text-slate-400"><th className="py-1.5">Area</th>{Object.values(ROLE_LABEL).map((r) => <th key={r} className="py-1.5 text-center">{r}</th>)}</tr></thead>
              <tbody className="divide-y divide-slate-100">{areas.map((a) => <tr key={a}><td className="py-1.5 capitalize">{a}</td>{(['super_admin', 'manager', 'agent'] as const).map((r) => <td key={r} className="py-1.5 text-center">{PERMS[a].includes(r) ? '✓' : <span className="text-slate-300">—</span>}</td>)}</tr>)}</tbody>
            </table></div>
          </Card>
        </div>
        <div className="space-y-3">
          {users.map((u) => (
            <details key={u.id} className="rounded-2xl border border-slate-200 bg-white">
              <summary className="flex cursor-pointer items-center gap-3 p-4">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-slate-100 text-sm font-bold">{u.name.split(' ').map((x) => x[0]).slice(0, 2).join('').toUpperCase()}</span>
                <span className="min-w-0 flex-1"><span className="block font-semibold">{u.name} {u.id === me.id && <span className="text-xs font-normal text-slate-400">(you)</span>}</span><span className="block truncate text-xs text-slate-500">{u.email} · last sign-in {ago(u.last_login)} · {leadCounts.get(u.id) || 0} open leads</span></span>
                <Badge tone={u.role === 'super_admin' ? 'violet' : u.role === 'manager' ? 'blue' : 'slate'}>{ROLE_LABEL[u.role]}</Badge>
                {!u.active && <Badge tone="rose">Disabled</Badge>}
              </summary>
              <div className="grid gap-5 border-t border-slate-100 p-4 md:grid-cols-2">
                <form action={updateUser} className="space-y-3">
                  <input type="hidden" name="id" value={u.id} />
                  <Field label="Name"><input name="name" defaultValue={u.name} className={inputCls} /></Field>
                  <Field label="Mobile"><input name="phone" defaultValue={u.phone} className={inputCls} /></Field>
                  <Field label="Role"><select name="role" defaultValue={u.role} className={inputCls}>{Object.entries(ROLE_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Field>
                  <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked={!!u.active} className="h-4 w-4 accent-[#2b3a63]" /> Account active</label>
                  <Submit>Save</Submit>
                </form>
                <div className="space-y-4">
                  <form action={resetUserPassword} className="space-y-2">
                    <input type="hidden" name="id" value={u.id} />
                    <Field label="Set a new password" hint="Signs them out everywhere"><input name="password" type="password" minLength={10} required className={inputCls} autoComplete="new-password" /></Field>
                    <Submit pendingText="Updating…">Reset password</Submit>
                  </form>
                  <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                    <form action={signOutEverywhere}><input type="hidden" name="id" value={u.id} /><button className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold hover:bg-slate-50">Sign out everywhere</button></form>
                    {u.id !== me.id && <form action={deleteUser}><input type="hidden" name="id" value={u.id} /><ConfirmSubmit message={`Delete ${u.name}’s account? Their leads become unassigned.`} className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50">Delete account</ConfirmSubmit></form>}
                  </div>
                </div>
              </div>
            </details>
          ))}
        </div>
      </div>
    </>
  );
}
