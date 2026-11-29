import { currentUser, can } from '@/lib/auth';
import { all } from '@/lib/db';
import { audit } from '@/lib/db';

// CSV export of leads (respects the same filters as the list).
export async function GET(req: Request) {
  const user = await currentUser();
  if (!user || !can(user, 'leads')) return new Response('Unauthorized', { status: 401 });
  const sp = new URL(req.url).searchParams;
  const where: string[] = ['1=1']; const args: (string | number)[] = [];
  if (user.role === 'agent') { where.push('(l.assigned_to IS NULL OR l.assigned_to=?)'); args.push(user.id); }
  if (sp.get('q')) { where.push('(l.name LIKE ? OR l.phone LIKE ? OR l.email LIKE ? OR l.context LIKE ?)'); args.push(...Array(4).fill(`%${sp.get('q')}%`)); }
  for (const k of ['status', 'kind', 'source']) if (sp.get(k)) { where.push(`l.${k}=?`); args.push(sp.get(k)!); }
  if (sp.get('from')) { where.push('l.created_at >= ?'); args.push(sp.get('from')!); }
  if (sp.get('to')) { where.push('l.created_at <= ?'); args.push(sp.get('to')! + 'T23:59:59'); }
  const rows = all<Record<string, string | number | null>>(`SELECT l.id, l.created_at, l.kind, l.source, l.name, l.phone, l.email, l.context, l.message, l.status, u.name owner, l.follow_up, l.value, l.page FROM leads l LEFT JOIN users u ON u.id=l.assigned_to WHERE ${where.join(' AND ')} ORDER BY l.created_at DESC`, ...args);
  const cols = ['id', 'created_at', 'kind', 'source', 'name', 'phone', 'email', 'context', 'message', 'status', 'owner', 'follow_up', 'value', 'page'];
  const esc = (v: unknown) => { let s = String(v ?? ''); if (/^[=+\-@]/.test(s)) s = "'" + s; return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const csv = [cols.join(','), ...rows.map((r) => cols.map((c) => esc(r[c])).join(','))].join('\n');
  audit(user, 'export_leads', 'lead', '', `${rows.length} rows`);
  return new Response('﻿' + csv, { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="travel-bellz-leads-${new Date().toISOString().slice(0, 10)}.csv"` } });
}
