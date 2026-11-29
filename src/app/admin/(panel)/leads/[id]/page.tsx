import Link from 'next/link';
import { notFound } from 'next/navigation';
import Icon from '@/components/Icon';
import { PageHeader, Card, Badge, Notice, Field, fmtDate, ago, inputCls, btnGhost } from '@/components/admin/ui';
import { Submit, ConfirmSubmit } from '@/components/admin/client';
import { requireUser, listUsers } from '@/lib/auth';
import { all, get } from '@/lib/db';
import { updateLead, addNote, deleteLead } from '@/lib/admin/leads';
import { LEAD_STATUSES, STATUS_LABEL, STATUS_TONE, KIND_LABEL } from '@/lib/admin/constants';
import { getSettings } from '@/lib/content';
import { waHref } from '@/lib/site';

export const metadata = { title: 'Lead' };
type Lead = { id: number; created_at: string; updated_at: string | null; kind: string; name: string; phone: string; email: string; context: string; message: string; page: string; data: string; status: string; assigned_to: number | null; follow_up: string | null; value: number; source: string };

export default async function LeadPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string>> }) {
  const user = await requireUser('leads');
  const id = Number((await params).id);
  const sp = await searchParams;
  const l = get<Lead>('SELECT * FROM leads WHERE id=?', id);
  if (!l) notFound();
  if (user.role === 'agent' && l.assigned_to && l.assigned_to !== user.id) notFound();
  const notes = all<{ id: number; note: string; created_at: string; name: string | null }>('SELECT n.id, n.note, n.created_at, u.name FROM lead_notes n LEFT JOIN users u ON u.id=n.user_id WHERE n.lead_id=? ORDER BY n.id DESC', id);
  const staff = listUsers().filter((u) => u.active);
  let extra: Record<string, string> = {};
  try { extra = JSON.parse(l.data || '{}'); } catch {}
  const shown = Object.entries(extra).filter(([k]) => !['at', 'kind', 'name', 'phone', 'email', 'context', 'message', 'page'].includes(k) && extra[k]);
  const phone10 = l.phone.replace(/\D/g, '').slice(-10);
  const greeting = `Hi ${l.name.split(' ')[0]}, this is ${user.name.split(' ')[0]} from Travel Bellz regarding your ${KIND_LABEL[l.kind]?.toLowerCase() || ''} enquiry${l.context ? ` (${l.context})` : ''}.`;

  return (
    <>
      <PageHeader title={l.name || 'Unnamed lead'} sub={`${KIND_LABEL[l.kind] || l.kind} · received ${fmtDate(l.created_at)} via ${l.source}`} back={['All leads', '/admin/leads']}>
        <a href={`tel:+91${phone10}`} className={btnGhost}><Icon name="phone" size={15} /> Call</a>
        <a href={waHref('91' + phone10, greeting)} target="_blank" rel="noopener" className="inline-flex items-center gap-1.5 rounded-lg bg-[#1faa59] px-3.5 py-2 text-sm font-semibold text-white"><Icon name="whatsapp" size={15} /> WhatsApp</a>
        {l.email && <a href={`mailto:${l.email}?subject=${encodeURIComponent('Your Travel Bellz enquiry')}&body=${encodeURIComponent(greeting)}`} className={btnGhost}><Icon name="mail" size={15} /> Email</a>}
      </PageHeader>
      <Notice sp={sp} />
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          <Card title="Enquiry">
            <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
              {[['Phone', l.phone], ['Email', l.email || '—'], ['About', l.context || '—'], ['Page', l.page || '—'], ...shown.map(([k, v]) => [k.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase()), v])].map(([k, v]) => (
                <div key={k}><dt className="text-xs text-slate-400">{k}</dt><dd className="break-words font-medium text-slate-800">{k === 'Page' && v !== '—' ? <Link href={v} target="_blank" className="text-blue-700 hover:underline">{v}</Link> : v}</dd></div>
              ))}
            </dl>
            {l.message && <div className="mt-4 whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-sm text-slate-700">{l.message}</div>}
          </Card>
          <Card title="Notes & history">
            <form action={addNote} className="mb-5 flex gap-2">
              <input type="hidden" name="id" value={l.id} />
              <input name="note" required placeholder="Add a note — call summary, quote sent, preferences…" className={inputCls} aria-label="Note" />
              <Submit pendingText="Adding…">Add</Submit>
            </form>
            {notes.length === 0 ? <p className="text-sm text-slate-500">No notes yet.</p> : (
              <ol className="space-y-3">{notes.map((n) => (
                <li key={n.id} className="flex gap-3"><span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-blue-500" /><div><p className="text-sm text-slate-800">{n.note}</p><p className="text-xs text-slate-400">{n.name || 'System'} · {ago(n.created_at)}</p></div></li>
              ))}</ol>
            )}
          </Card>
        </div>
        <div className="space-y-6">
          <Card title="Manage" action={<Badge tone={STATUS_TONE[l.status]}>{STATUS_LABEL[l.status]}</Badge>}>
            <form action={updateLead} className="space-y-4">
              <input type="hidden" name="id" value={l.id} />
              <Field label="Status"><select name="status" defaultValue={l.status} className={inputCls}>{LEAD_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}</select></Field>
              <Field label="Assigned to">
                <select name="assigned_to" defaultValue={l.assigned_to ?? ''} className={inputCls} disabled={user.role === 'agent'}>
                  <option value="">Unassigned</option>{staff.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </Field>
              <Field label="Next follow-up"><input type="date" name="follow_up" defaultValue={l.follow_up || ''} className={inputCls} /></Field>
              <Field label="Estimated booking value (₹)" hint="Used for the pipeline total on the dashboard"><input name="value" inputMode="numeric" defaultValue={l.value || ''} className={inputCls} /></Field>
              <Submit />
            </form>
          </Card>
          <Card title="Details">
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-slate-500">Lead ID</dt><dd>#{l.id}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Last updated</dt><dd>{fmtDate(l.updated_at)}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Settings email</dt><dd className="truncate">{getSettings().leadEmail || '—'}</dd></div>
            </dl>
            {user.role !== 'agent' && (
              <form action={deleteLead} className="mt-4 border-t border-slate-100 pt-4"><input type="hidden" name="id" value={l.id} /><ConfirmSubmit message="Delete this lead and its notes permanently?">Delete lead</ConfirmSubmit></form>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}
