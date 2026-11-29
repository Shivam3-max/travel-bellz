import { PageHeader, Card, fmtDate } from '@/components/admin/ui';
import PasswordForm from '@/components/admin/PasswordForm';
import { requireUser, ROLE_LABEL } from '@/lib/auth';
import { all } from '@/lib/db';

export const metadata = { title: 'My profile' };
export default async function Profile() {
  const u = await requireUser();
  const sessions = all<{ created_at: string; expires_at: string; ip: string }>('SELECT created_at, expires_at, ip FROM sessions WHERE user_id=? ORDER BY created_at DESC LIMIT 10', u.id);
  return (
    <>
      <PageHeader title="My profile" sub={`${u.name} · ${u.email} · ${ROLE_LABEL[u.role]}`} />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Change password"><PasswordForm /></Card>
        <Card title="Active sign-ins">
          <ul className="space-y-2 text-sm">{sessions.map((s, i) => <li key={i} className="flex justify-between"><span>Signed in {fmtDate(s.created_at)}</span><span className="text-xs text-slate-400">{s.ip || 'this network'}</span></li>)}</ul>
        </Card>
      </div>
    </>
  );
}
