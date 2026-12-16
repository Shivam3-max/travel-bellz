import { after } from 'next/server';
import { run, now } from '@/lib/db';
import { sendToSheet } from '@/lib/sheet';

// Website enquiries → leads table (managed in Admin → Leads).
const hits = new Map<string, number[]>();

export async function POST(req: Request) {
  try {
    const ip = req.headers.get('x-forwarded-for') || 'local';
    const recent = (hits.get(ip) || []).filter((t) => t > Date.now() - 10 * 60e3);
    if (recent.length >= 15) return Response.json({ ok: false, error: 'Too many requests' }, { status: 429 });
    hits.set(ip, [...recent, Date.now()]);
    const body = (await req.json()) as Record<string, unknown>;
    const s = (k: string, n = 500) => String(body[k] ?? '').slice(0, n).trim();
    const known = ['kind', 'name', 'phone', 'email', 'context', 'message', 'page'];
    const extra = Object.fromEntries(Object.entries(body).filter(([k]) => !known.includes(k)).map(([k, v]) => [k.slice(0, 40), String(v).slice(0, 500)]));
    if (!s('name') || !s('phone')) return Response.json({ ok: false }, { status: 400 });
    const lead = { kind: s('kind', 40) || 'general', name: s('name', 120), phone: s('phone', 40), email: s('email', 160), context: s('context'), message: s('message', 3000), page: s('page', 200) };
    const r = run('INSERT INTO leads(created_at, kind, name, phone, email, context, message, page, data, source, updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?)',
      now(), lead.kind, lead.name, lead.phone, lead.email, lead.context, lead.message, lead.page, JSON.stringify(extra), 'website', now());
    // Copy to the Google Sheet after replying, so a slow or failing Google never affects the visitor.
    after(() => sendToSheet({ ...lead, id: r.lastInsertRowid, extra, source: 'website' }));
    return Response.json({ ok: true });
  } catch {
    return Response.json({ ok: false }, { status: 400 });
  }
}
