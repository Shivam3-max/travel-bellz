import { PageHeader, Pager, inputCls, btnPrimary, fmtDate, qs } from '@/components/admin/ui';
import { requireUser } from '@/lib/auth';
import { all, get } from '@/lib/db';

export const metadata = { title: 'Activity log' };
type SP = { user?: string; entity?: string; page?: string };
export default async function Activity({ searchParams }: { searchParams: Promise<SP> }) {
  await requireUser('activity');
  const sp = await searchParams;
  const where: string[] = ['1=1']; const args: string[] = [];
  if (sp.user) { where.push('user_name=?'); args.push(sp.user); }
  if (sp.entity) { where.push('entity=?'); args.push(sp.entity); }
  const W = where.join(' AND ');
  const total = get<{ n: number }>(`SELECT COUNT(*) n FROM audit WHERE ${W}`, ...args)!.n;
  const per = 50; const page = Math.max(1, Number(sp.page || 1));
  const rows = all<{ id: number; user_name: string; action: string; entity: string; entity_id: string; details: string; created_at: string }>(`SELECT * FROM audit WHERE ${W} ORDER BY id DESC LIMIT ${per} OFFSET ${(page - 1) * per}`, ...args);
  const users = all<{ user_name: string }>('SELECT DISTINCT user_name FROM audit ORDER BY user_name');
  const entities = all<{ entity: string }>("SELECT DISTINCT entity FROM audit WHERE entity <> '' ORDER BY entity");
  return (
    <>
      <PageHeader title="Activity log" sub="Who changed what, and when. Kept for accountability across the team." />
      <form className="mb-4 flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-3">
        <select name="user" defaultValue={sp.user || ''} className={`${inputCls} max-w-xs`} aria-label="User"><option value="">All people</option>{users.map((u) => <option key={u.user_name}>{u.user_name}</option>)}</select>
        <select name="entity" defaultValue={sp.entity || ''} className={`${inputCls} max-w-xs`} aria-label="Area"><option value="">All areas</option>{entities.map((e) => <option key={e.entity}>{e.entity}</option>)}</select>
        <button className={btnPrimary}>Filter</button>
      </form>
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full min-w-[700px] text-sm">
          <thead className="border-b border-slate-100 text-left text-[11px] uppercase tracking-wider text-slate-400"><tr><th className="px-4 py-3">When</th><th className="px-4 py-3">Who</th><th className="px-4 py-3">Action</th><th className="px-4 py-3">Item</th><th className="px-4 py-3">Details</th></tr></thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((r) => <tr key={r.id}><td className="whitespace-nowrap px-4 py-2.5 text-xs text-slate-500">{fmtDate(r.created_at)}</td><td className="px-4 py-2.5 font-medium">{r.user_name}</td><td className="px-4 py-2.5">{r.action.replace(/_/g, ' ')}</td><td className="px-4 py-2.5 text-xs text-slate-500">{r.entity} {r.entity_id}</td><td className="max-w-xs truncate px-4 py-2.5 text-xs text-slate-500">{r.details}</td></tr>)}
          </tbody>
        </table>
      </div>
      <Pager page={page} pages={Math.max(1, Math.ceil(total / per))} base={`/admin/activity${qs(sp, {})}`} />
    </>
  );
}
