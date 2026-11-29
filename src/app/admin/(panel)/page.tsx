import Link from 'next/link';
import Icon from '@/components/Icon';
import { PageHeader, Card, Stat, Badge, ago, btnPrimary, btnGhost } from '@/components/admin/ui';
import { requireUser, can } from '@/lib/auth';
import { all, get } from '@/lib/db';
import { getPackages, basePackages } from '@/lib/data';
import { STATUS_LABEL, STATUS_TONE, KIND_LABEL, LEAD_STATUSES } from '@/lib/admin/constants';

export const metadata = { title: 'Dashboard' };

type LeadRow = { id: number; name: string; phone: string; kind: string; context: string; status: string; created_at: string; follow_up: string | null };

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ welcome?: string; denied?: string }> }) {
  const user = await requireUser();
  const sp = await searchParams;
  const mine = user.role === 'agent' ? ` AND (assigned_to IS NULL OR assigned_to=${user.id})` : '';
  const n = (sql: string) => get<{ n: number }>(sql)!.n;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const weekAgo = new Date(Date.now() - 7 * 864e5).toISOString();
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1).toISOString();

  const total = n(`SELECT COUNT(*) n FROM leads WHERE 1=1${mine}`);
  const fresh = n(`SELECT COUNT(*) n FROM leads WHERE status='new'${mine}`);
  const week = n(`SELECT COUNT(*) n FROM leads WHERE created_at >= '${weekAgo}'${mine}`);
  const wonMonth = n(`SELECT COUNT(*) n FROM leads WHERE status='won' AND updated_at >= '${monthStart}'${mine}`);
  const closed = n(`SELECT COUNT(*) n FROM leads WHERE status IN ('won','lost')${mine}`);
  const won = n(`SELECT COUNT(*) n FROM leads WHERE status='won'${mine}`);
  const pipelineValue = get<{ v: number }>(`SELECT COALESCE(SUM(value),0) v FROM leads WHERE status IN ('contacted','quoted','follow_up')${mine}`)!.v;

  // last 14 days
  const days = [...Array(14)].map((_, i) => { const d = new Date(today); d.setDate(d.getDate() - 13 + i); return d; });
  const perDay = all<{ d: string; n: number }>(`SELECT substr(created_at,1,10) d, COUNT(*) n FROM leads WHERE created_at >= '${days[0].toISOString()}'${mine} GROUP BY d`);
  const dayMap = new Map(perDay.map((r) => [r.d, r.n]));
  const series = days.map((d) => { const k = d.toISOString().slice(0, 10); return { label: d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }), n: dayMap.get(k) || 0 }; });
  const maxDay = Math.max(1, ...series.map((s) => s.n));

  const byKind = all<{ kind: string; n: number }>(`SELECT kind, COUNT(*) n FROM leads WHERE 1=1${mine} GROUP BY kind ORDER BY n DESC`);
  const maxKind = Math.max(1, ...byKind.map((k) => k.n));
  const pipeline = LEAD_STATUSES.map((s) => ({ s, n: n(`SELECT COUNT(*) n FROM leads WHERE status='${s}'${mine}`) }));
  const recent = all<LeadRow>(`SELECT id, name, phone, kind, context, status, created_at, follow_up FROM leads WHERE 1=1${mine} ORDER BY created_at DESC LIMIT 8`);
  const todayStr = new Date().toISOString().slice(0, 10);
  const due = all<LeadRow>(`SELECT id, name, phone, kind, context, status, created_at, follow_up FROM leads WHERE follow_up IS NOT NULL AND follow_up <> '' AND follow_up <= '${todayStr}' AND status NOT IN ('won','lost')${mine} ORDER BY follow_up LIMIT 8`);

  const live = getPackages();
  const hidden = n('SELECT COUNT(*) n FROM package_overrides WHERE hidden=1');
  const custom = n("SELECT COUNT(*) n FROM custom_packages WHERE status='published'");
  const banners = n('SELECT COUNT(*) n FROM banners WHERE active=1');
  const activity = can(user, 'activity') ? all<{ user_name: string; action: string; entity: string; entity_id: string; created_at: string }>('SELECT user_name, action, entity, entity_id, created_at FROM audit ORDER BY id DESC LIMIT 8') : [];

  return (
    <>
      {sp.welcome && <div className="mb-5 rounded-2xl bg-emerald-50 px-5 py-4 text-sm text-emerald-900"><b>Welcome to the Travel Bellz admin.</b> Next steps: add staff in <Link className="underline" href="/admin/users">Staff & roles</Link>, upload hero banners in <Link className="underline" href="/admin/banners">Hero banners</Link>, and check contact details in <Link className="underline" href="/admin/settings">Site settings</Link>.</div>}
      {sp.denied && <div className="mb-5 rounded-2xl bg-amber-50 px-5 py-3 text-sm text-amber-900">Your role doesn’t have access to that section.</div>}
      <PageHeader title={`Good ${new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}, ${user.name.split(' ')[0]}`} sub={user.role === 'agent' ? 'Your leads and follow-ups at a glance.' : 'Leads, pipeline and catalogue at a glance.'}>
        <Link href="/admin/leads/new" className={btnPrimary}><Icon name="user" size={15} /> Add lead</Link>
        {can(user, 'packages') && <Link href="/admin/custom-packages/new" className={btnGhost}><Icon name="sparkle" size={15} /> New package</Link>}
      </PageHeader>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="New leads" value={fresh} sub={`${total} total`} icon="users" href="/admin/leads?status=new" />
        <Stat label="Leads this week" value={week} sub="last 7 days" icon="calendar" tone="slate" href="/admin/leads" />
        <Stat label="Booked this month" value={wonMonth} sub={closed ? `${Math.round((won / closed) * 100)}% win rate (closed leads)` : 'no closed leads yet'} icon="check" tone="green" href="/admin/leads?status=won" />
        <Stat label="Open pipeline" value={'₹' + pipelineValue.toLocaleString('en-IN')} sub="estimated value, open leads" icon="tag" tone="amber" href="/admin/leads?status=quoted" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Card title="Enquiries — last 14 days" sub="All channels, by day received">
          <div className="flex h-48 items-end gap-1.5" role="img" aria-label={`Enquiries per day: ${series.map((s) => `${s.label} ${s.n}`).join(', ')}`}>
            {series.map((s) => (
              <div key={s.label} className="group relative flex h-full flex-1 flex-col justify-end">
                <span className="pointer-events-none absolute -top-1 left-1/2 z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-md bg-slate-900 px-2 py-1 text-[11px] text-white opacity-0 transition group-hover:opacity-100">{s.label}: {s.n}</span>
                <div className="w-full rounded-t-[4px] bg-[#2563d6] transition group-hover:bg-[#0f4ca4]" style={{ height: `${s.n ? Math.max(4, (s.n / maxDay) * 100) : 0}%` }} />
                <div className="h-px w-full bg-slate-200" />
              </div>
            ))}
          </div>
          <div className="mt-2 flex justify-between text-[11px] text-slate-400"><span>{series[0].label}</span><span>{series[6].label}</span><span>Today</span></div>
        </Card>
        <Card title="Pipeline" sub="Leads by stage">
          <div className="space-y-2.5">
            {pipeline.map((p) => (
              <Link key={p.s} href={`/admin/leads?status=${p.s}`} className="flex items-center justify-between rounded-lg px-2 py-1.5 hover:bg-slate-50">
                <Badge tone={STATUS_TONE[p.s]}>{STATUS_LABEL[p.s]}</Badge>
                <span className="font-display text-lg font-semibold">{p.n}</span>
              </Link>
            ))}
          </div>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Card title="Latest enquiries" action={<Link href="/admin/leads" className="text-xs font-semibold text-blue-700">All leads →</Link>}>
          {recent.length === 0 ? <p className="text-sm text-slate-500">No enquiries yet. Website forms, the trip planner and manual entries land here.</p> : (
            <ul className="-my-2 divide-y divide-slate-100">
              {recent.map((l) => (
                <li key={l.id}>
                  <Link href={`/admin/leads/${l.id}`} className="flex items-center gap-3 py-2.5 hover:bg-slate-50">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-slate-100 text-xs font-bold text-slate-600">{(l.name || '?').slice(0, 1).toUpperCase()}</span>
                    <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{l.name || 'Unnamed'}</span><span className="block truncate text-xs text-slate-500">{KIND_LABEL[l.kind] || l.kind}{l.context ? ` · ${l.context}` : ''}</span></span>
                    <Badge tone={STATUS_TONE[l.status]}>{STATUS_LABEL[l.status] || l.status}</Badge>
                    <span className="hidden w-16 text-right text-xs text-slate-400 sm:block">{ago(l.created_at)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <div className="space-y-6">
          <Card title="Follow-ups due" sub="Today and overdue">
            {due.length === 0 ? <p className="text-sm text-slate-500">Nothing due. 🎉</p> : (
              <ul className="space-y-2">{due.map((l) => (
                <li key={l.id}><Link href={`/admin/leads/${l.id}`} className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2 text-sm hover:border-slate-300"><span className="truncate font-medium">{l.name}</span><span className={`text-xs font-semibold ${l.follow_up! < todayStr ? 'text-rose-600' : 'text-amber-700'}`}>{l.follow_up! < todayStr ? 'Overdue' : 'Today'}</span></Link></li>
              ))}</ul>
            )}
          </Card>
          <Card title="Enquiry types">
            <div className="space-y-2.5">
              {byKind.length === 0 && <p className="text-sm text-slate-500">No data yet.</p>}
              {byKind.map((k) => (
                <div key={k.kind}>
                  <div className="mb-1 flex justify-between text-xs"><span className="text-slate-600">{KIND_LABEL[k.kind] || k.kind}</span><span className="font-semibold text-slate-900">{k.n}</span></div>
                  <div className="h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-[#2563d6]" style={{ width: `${(k.n / maxKind) * 100}%` }} /></div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {can(user, 'packages') && (
        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Stat label="Packages live on site" value={live.length} sub={basePackages().length ? `${basePackages().length} from Thomas Cook` : 'Add them in Packages'} icon="sun" tone="slate" href="/admin/custom-packages" />
          <Stat label="Hidden packages" value={hidden} icon="x" tone="slate" href="/admin/packages?show=hidden" />
          <Stat label="Our own packages" value={custom} sub="published" icon="sparkle" tone="slate" href="/admin/custom-packages" />
          <Stat label="Active hero banners" value={banners} icon="camera" tone="slate" href="/admin/banners" />
        </div>
      )}

      {activity.length > 0 && (
        <Card title="Recent activity" className="mt-6" action={<Link href="/admin/activity" className="text-xs font-semibold text-blue-700">Full log →</Link>}>
          <ul className="space-y-2 text-sm">
            {activity.map((a, i) => <li key={i} className="flex justify-between gap-3"><span><b>{a.user_name}</b> <span className="text-slate-500">{a.action.replace(/_/g, ' ')}</span> {a.entity && <span className="text-slate-400">{a.entity} {a.entity_id}</span>}</span><span className="shrink-0 text-xs text-slate-400">{ago(a.created_at)}</span></li>)}
          </ul>
        </Card>
      )}
    </>
  );
}
