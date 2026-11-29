import Link from 'next/link';
import Icon from '@/components/Icon';
import { PageHeader, Badge, Notice, Empty, Pager, ago, inputCls, btnPrimary, btnGhost, qs } from '@/components/admin/ui';
import { AutoSubmit } from '@/components/admin/client';
import { requireUser, listUsers } from '@/lib/auth';
import { all, get } from '@/lib/db';
import { quickStatus } from '@/lib/admin/leads';
import { LEAD_STATUSES, STATUS_LABEL, STATUS_TONE, KIND_LABEL, SOURCES } from '@/lib/admin/constants';

export const metadata = { title: 'Leads' };
type SP = { q?: string; status?: string; kind?: string; owner?: string; source?: string; from?: string; to?: string; page?: string; saved?: string; deleted?: string; error?: string };
type Row = { id: number; created_at: string; kind: string; name: string; phone: string; email: string; context: string; status: string; assigned_to: number | null; follow_up: string | null; source: string; owner: string | null };

export default async function Leads({ searchParams }: { searchParams: Promise<SP> }) {
  const user = await requireUser('leads');
  const sp = await searchParams;
  const where: string[] = ['1=1']; const args: (string | number)[] = [];
  if (user.role === 'agent') { where.push('(l.assigned_to IS NULL OR l.assigned_to=?)'); args.push(user.id); }
  if (sp.q) { where.push('(l.name LIKE ? OR l.phone LIKE ? OR l.email LIKE ? OR l.context LIKE ? OR l.message LIKE ?)'); args.push(...Array(5).fill(`%${sp.q}%`)); }
  if (sp.status) { where.push('l.status=?'); args.push(sp.status); }
  if (sp.kind) { where.push('l.kind=?'); args.push(sp.kind); }
  if (sp.source) { where.push('l.source=?'); args.push(sp.source); }
  if (sp.owner === 'me') { where.push('l.assigned_to=?'); args.push(user.id); }
  else if (sp.owner === 'none') where.push('l.assigned_to IS NULL');
  else if (sp.owner) { where.push('l.assigned_to=?'); args.push(Number(sp.owner)); }
  if (sp.from) { where.push('l.created_at >= ?'); args.push(sp.from); }
  if (sp.to) { where.push('l.created_at <= ?'); args.push(sp.to + 'T23:59:59'); }
  const W = where.join(' AND ');
  const total = get<{ n: number }>(`SELECT COUNT(*) n FROM leads l WHERE ${W}`, ...args)!.n;
  const per = 25; const page = Math.max(1, Number(sp.page || 1)); const pages = Math.max(1, Math.ceil(total / per));
  const rows = all<Row>(`SELECT l.*, u.name owner FROM leads l LEFT JOIN users u ON u.id=l.assigned_to WHERE ${W} ORDER BY l.created_at DESC LIMIT ${per} OFFSET ${(page - 1) * per}`, ...args);
  const staff = listUsers().filter((u) => u.active);
  const kinds = all<{ kind: string }>('SELECT DISTINCT kind FROM leads ORDER BY kind').map((k) => k.kind);
  const today = new Date().toISOString().slice(0, 10);

  return (
    <>
      <PageHeader title="Leads & enquiries" sub={`${total} lead${total === 1 ? '' : 's'}${user.role === 'agent' ? ' assigned to you or unassigned' : ''}`}>
        <a href={`/admin/export/leads${qs(sp, {})}`} className={btnGhost}><Icon name="doc" size={15} /> Export CSV</a>
        <Link href="/admin/leads/new" className={btnPrimary}><Icon name="user" size={15} /> Add lead</Link>
      </PageHeader>
      <Notice sp={sp} />
      <div className="mb-4 flex gap-1.5 overflow-x-auto pb-1">
        <Link href={`/admin/leads${qs(sp, { status: undefined })}`} className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ${!sp.status ? 'bg-[#2b3a63] text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200'}`}>All</Link>
        {LEAD_STATUSES.map((s) => <Link key={s} href={`/admin/leads${qs(sp, { status: s })}`} className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ${sp.status === s ? 'bg-[#2b3a63] text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200'}`}>{STATUS_LABEL[s]}</Link>)}
      </div>
      <form className="mb-4 grid gap-2 rounded-2xl border border-slate-200 bg-white p-3 md:grid-cols-[2fr_1fr_1fr_1fr_1fr_1fr_auto]">
        {sp.status && <input type="hidden" name="status" value={sp.status} />}
        <input name="q" defaultValue={sp.q} placeholder="Search name, phone, email, trip…" className={inputCls} aria-label="Search" />
        <select name="kind" defaultValue={sp.kind || ''} className={inputCls} aria-label="Type"><option value="">All types</option>{kinds.map((k) => <option key={k} value={k}>{KIND_LABEL[k] || k}</option>)}</select>
        <select name="source" defaultValue={sp.source || ''} className={inputCls} aria-label="Source"><option value="">All sources</option>{SOURCES.map((s) => <option key={s}>{s}</option>)}</select>
        <select name="owner" defaultValue={sp.owner || ''} className={inputCls} aria-label="Owner"><option value="">Anyone</option><option value="me">Assigned to me</option><option value="none">Unassigned</option>{user.role !== 'agent' && staff.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
        <input type="date" name="from" defaultValue={sp.from} className={inputCls} aria-label="From date" />
        <input type="date" name="to" defaultValue={sp.to} className={inputCls} aria-label="To date" />
        <button className={btnPrimary}>Filter</button>
      </form>
      {rows.length === 0 ? <Empty title="No leads found" sub="Try clearing filters. New website enquiries appear here automatically." /> : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full min-w-[860px] text-sm">
            <thead className="border-b border-slate-100 text-left text-[11px] uppercase tracking-wider text-slate-400">
              <tr><th className="px-4 py-3">Lead</th><th className="px-4 py-3">Enquiry</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Owner</th><th className="px-4 py-3">Follow-up</th><th className="px-4 py-3">Received</th><th className="px-4 py-3" /></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((l) => (
                <tr key={l.id} className="hover:bg-slate-50/60">
                  <td className="px-4 py-3"><Link href={`/admin/leads/${l.id}`} className="font-semibold text-slate-900 hover:text-blue-700">{l.name || 'Unnamed'}</Link><div className="text-xs text-slate-500">{l.phone}{l.email ? ` · ${l.email}` : ''}</div></td>
                  <td className="max-w-[260px] px-4 py-3"><div className="text-xs font-semibold text-slate-700">{KIND_LABEL[l.kind] || l.kind} <span className="font-normal text-slate-400">· {l.source}</span></div><div className="truncate text-xs text-slate-500">{l.context || '—'}</div></td>
                  <td className="px-4 py-3">
                    <form action={quickStatus}><input type="hidden" name="id" value={l.id} />
                      <AutoSubmit><select name="status" defaultValue={l.status} aria-label="Status" className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-semibold">{LEAD_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}</select></AutoSubmit>
                    </form>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">{l.owner || <span className="text-slate-400">Unassigned</span>}</td>
                  <td className="px-4 py-3 text-xs">{l.follow_up ? <span className={l.follow_up < today && !['won', 'lost'].includes(l.status) ? 'font-semibold text-rose-600' : 'text-slate-600'}>{l.follow_up}</span> : <span className="text-slate-300">—</span>}</td>
                  <td className="px-4 py-3 text-xs text-slate-500">{ago(l.created_at)}</td>
                  <td className="px-4 py-3 text-right"><Badge tone={STATUS_TONE[l.status]}>{STATUS_LABEL[l.status]}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pager page={page} pages={pages} base={`/admin/leads${qs(sp, {})}`} />
    </>
  );
}
