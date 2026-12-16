import 'server-only';
import { getSettings } from './content';

// Copies each new enquiry into a Google Sheet tab through a Google Apps Script web app
// (Admin → Site settings → Google Sheet). See docs/google-sheet-enquiries.md for the script.
export type SheetLead = {
  id?: number | bigint; kind?: string; name: string; phone: string; email?: string;
  context?: string; message?: string; page?: string; source?: string; extra?: Record<string, string>;
};

export const DEFAULT_SHEET_TAB = 'Website Enquiries';

export async function sendToSheet(lead: SheetLead, opts: { throwOnError?: boolean } = {}): Promise<boolean> {
  const s = getSettings();
  const url = String(s.sheetWebhook || '').trim();
  // localhost is only for automated tests; the admin form accepts script.google.com links only.
  if (!/^(https:\/\/script\.google(usercontent)?\.com\/|http:\/\/127\.0\.0\.1:\d+\/)/.test(url)) {
    if (opts.throwOnError) throw new Error(url ? 'The link must start with https://script.google.com/' : 'No Google Sheet link is saved yet.');
    return false;
  }
  const details = Object.entries(lead.extra || {}).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join('\n');
  const payload = {
    secret: s.sheetSecret || '',
    tab: String(s.sheetTab || '').trim() || DEFAULT_SHEET_TAB,
    row: {
      'Received': new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' }),
      'Lead #': lead.id != null ? String(lead.id) : '',
      'Type': lead.kind || '',
      'Name': lead.name,
      'Phone': lead.phone,
      'Email': lead.email || '',
      'Tour / interest': lead.context || '',
      'Message': lead.message || '',
      'Trip details': details,
      'Page': lead.page || '',
      'Source': lead.source || 'website',
    },
  };
  try {
    const res = await fetch(url, {
      method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload),
      redirect: 'follow', signal: AbortSignal.timeout(15000), cache: 'no-store',
    });
    const text = await res.text();
    let reply: { ok?: boolean; error?: string } | null = null;
    try { reply = JSON.parse(text); } catch { /* an HTML page means a sign-in / access problem */ }
    if (res.ok && reply?.ok) return true;
    const why = reply?.error || (reply ? `Google replied ${res.status}` : 'Google did not accept it — check the web app is deployed with “Who has access: Anyone”.');
    throw new Error(why);
  } catch (e) {
    if (opts.throwOnError) throw e;
    console.error('[sheet] Could not send enquiry to Google Sheet:', e instanceof Error ? e.message : e);
    return false;
  }
}
