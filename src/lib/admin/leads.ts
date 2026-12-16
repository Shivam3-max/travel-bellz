'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { get, run, now, audit } from '../db';
import { after } from 'next/server';
import { requireUser } from '../auth';
import { sendToSheet } from '../sheet';
import { LEAD_STATUSES } from './constants';


function canTouch(user: { id: number; role: string }, leadId: number) {
  if (user.role !== 'agent') return true;
  const l = get<{ assigned_to: number | null }>('SELECT assigned_to FROM leads WHERE id=?', leadId);
  return !!l && (l.assigned_to === null || l.assigned_to === user.id);
}

export async function updateLead(fd: FormData) {
  const u = await requireUser('leads');
  const id = Number(fd.get('id'));
  if (!canTouch(u, id)) redirect(`/admin/leads/${id}?error=` + encodeURIComponent('This lead is assigned to someone else.'));
  const status = String(fd.get('status') || 'new');
  if (!(LEAD_STATUSES as readonly string[]).includes(status)) redirect(`/admin/leads/${id}?error=Invalid%20status`);
  const assigned = fd.get('assigned_to') ? Number(fd.get('assigned_to')) : null;
  const follow = String(fd.get('follow_up') || '') || null;
  const value = Math.max(0, Number(String(fd.get('value') || '0').replace(/[^\d]/g, '')) || 0);
  const before = get<{ status: string }>('SELECT status FROM leads WHERE id=?', id);
  run('UPDATE leads SET status=?, assigned_to=?, follow_up=?, value=?, updated_at=? WHERE id=?', status, u.role === 'agent' ? (assigned ?? u.id) : assigned, follow, value, now(), id);
  if (before && before.status !== status) run('INSERT INTO lead_notes(lead_id, user_id, note, created_at) VALUES(?,?,?,?)', id, u.id, `Status changed: ${before.status} → ${status}`, now());
  audit(u, 'update_lead', 'lead', String(id), `status=${status}`);
  revalidatePath('/admin/leads');
  redirect(`/admin/leads/${id}?saved=1`);
}

export async function quickStatus(fd: FormData) {
  const u = await requireUser('leads');
  const id = Number(fd.get('id'));
  const status = String(fd.get('status'));
  if (!canTouch(u, id) || !(LEAD_STATUSES as readonly string[]).includes(status)) return;
  const before = get<{ status: string }>('SELECT status FROM leads WHERE id=?', id);
  run('UPDATE leads SET status=?, updated_at=? WHERE id=?', status, now(), id);
  if (before && before.status !== status) run('INSERT INTO lead_notes(lead_id, user_id, note, created_at) VALUES(?,?,?,?)', id, u.id, `Status changed: ${before.status} → ${status}`, now());
  audit(u, 'update_lead', 'lead', String(id), `status=${status}`);
  revalidatePath('/admin/leads');
}

export async function addNote(fd: FormData) {
  const u = await requireUser('leads');
  const id = Number(fd.get('id'));
  const note = String(fd.get('note') || '').trim().slice(0, 2000);
  if (note && canTouch(u, id)) {
    run('INSERT INTO lead_notes(lead_id, user_id, note, created_at) VALUES(?,?,?,?)', id, u.id, note, now());
    run('UPDATE leads SET updated_at=? WHERE id=?', now(), id);
  }
  redirect(`/admin/leads/${id}`);
}

export async function createLead(fd: FormData) {
  const u = await requireUser('leads');
  const name = String(fd.get('name') || '').trim();
  const phone = String(fd.get('phone') || '').trim();
  if (!name || !phone) redirect('/admin/leads/new?error=' + encodeURIComponent('Name and phone are required.'));
  const r = run('INSERT INTO leads(created_at, kind, name, phone, email, context, message, source, status, assigned_to, value, updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)',
    now(), String(fd.get('kind') || 'holiday'), name, phone, String(fd.get('email') || ''), String(fd.get('context') || ''), String(fd.get('message') || ''),
    String(fd.get('source') || 'walk-in'), 'new', u.role === 'agent' ? u.id : (fd.get('assigned_to') ? Number(fd.get('assigned_to')) : null),
    Number(String(fd.get('value') || '0').replace(/[^\d]/g, '')) || 0, now());
  audit(u, 'create_lead', 'lead', String(r.lastInsertRowid));
  after(() => sendToSheet({ id: r.lastInsertRowid, kind: String(fd.get('kind') || 'holiday'), name, phone, email: String(fd.get('email') || ''),
    context: String(fd.get('context') || ''), message: String(fd.get('message') || ''), source: `${String(fd.get('source') || 'walk-in')} (added by ${u.name || 'staff'})` }));
  redirect(`/admin/leads/${r.lastInsertRowid}?created=1`);
}

export async function deleteLead(fd: FormData) {
  const u = await requireUser('leads');
  if (u.role === 'agent') redirect('/admin/leads?error=' + encodeURIComponent('Only managers can delete leads.'));
  const id = Number(fd.get('id'));
  run('DELETE FROM leads WHERE id=?', id);
  audit(u, 'delete_lead', 'lead', String(id));
  redirect('/admin/leads?deleted=1');
}
