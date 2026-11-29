import { run, now } from '@/lib/db';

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
    run('INSERT INTO leads(created_at, kind, name, phone, email, context, message, page, data, source, updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?)',
      now(), s('kind', 40) || 'general', s('name', 120), s('phone', 40), s('email', 160), s('context'), s('message', 3000), s('page', 200), JSON.stringify(extra), 'website', now());
    return Response.json({ ok: true });
  } catch {
    return Response.json({ ok: false }, { status: 400 });
  }
}
