'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { get, run, now, audit, bumpCatalog } from '../db';
import { requireUser, hashPassword, passwordProblem, type Role } from '../auth';

const ROLES: Role[] = ['super_admin', 'manager', 'agent'];
const err = (m: string, to = '/admin/users') => redirect(`${to}?error=${encodeURIComponent(m)}`);
const superCount = () => get<{ n: number }>("SELECT COUNT(*) n FROM users WHERE role='super_admin' AND active=1")!.n;

export async function createUser(fd: FormData) {
  const u = await requireUser('users');
  const name = String(fd.get('name') || '').trim().slice(0, 80);
  const email = String(fd.get('email') || '').trim().toLowerCase();
  const role = String(fd.get('role')) as Role;
  const pw = String(fd.get('password') || '');
  if (!name || !/^\S+@\S+\.\S+$/.test(email)) err('Enter a name and a valid email.');
  if (!ROLES.includes(role)) err('Pick a role.');
  const p = passwordProblem(pw); if (p) err(p);
  if (get('SELECT id FROM users WHERE email=?', email)) err('A staff account with this email already exists.');
  const r = run('INSERT INTO users(name, email, password_hash, role, phone, created_at) VALUES(?,?,?,?,?,?)', name, email, hashPassword(pw), role, String(fd.get('phone') || '').slice(0, 20), now());
  audit(u, 'create_user', 'user', String(r.lastInsertRowid), `${email} as ${role}`);
  redirect('/admin/users?created=1');
}

export async function updateUser(fd: FormData) {
  const u = await requireUser('users');
  const id = Number(fd.get('id'));
  const role = String(fd.get('role')) as Role;
  const active = fd.get('active') ? 1 : 0;
  const target = get<{ role: string; active: number }>('SELECT role, active FROM users WHERE id=?', id);
  if (!target || !ROLES.includes(role)) err('Invalid user.');
  if (target!.role === 'super_admin' && (role !== 'super_admin' || !active) && superCount() <= 1) err('There must always be at least one active super admin.');
  if (id === u.id && !active) err('You cannot disable your own account.');
  run('UPDATE users SET name=?, role=?, active=?, phone=? WHERE id=?', String(fd.get('name') || '').trim().slice(0, 80) || 'Staff', role, active, String(fd.get('phone') || '').slice(0, 20), id);
  if (!active) run('DELETE FROM sessions WHERE user_id=?', id);
  audit(u, 'update_user', 'user', String(id), `role=${role} active=${active}`);
  redirect('/admin/users?saved=1');
}

export async function resetUserPassword(fd: FormData) {
  const u = await requireUser('users');
  const id = Number(fd.get('id'));
  const pw = String(fd.get('password') || '');
  const p = passwordProblem(pw); if (p) err(p);
  run('UPDATE users SET password_hash=? WHERE id=?', hashPassword(pw), id);
  run('DELETE FROM sessions WHERE user_id=?', id);
  audit(u, 'reset_password', 'user', String(id));
  redirect('/admin/users?saved=1');
}

export async function deleteUser(fd: FormData) {
  const u = await requireUser('users');
  const id = Number(fd.get('id'));
  const target = get<{ role: string }>('SELECT role FROM users WHERE id=?', id);
  if (id === u.id) err('You cannot delete your own account.');
  if (target?.role === 'super_admin' && superCount() <= 1) err('There must always be at least one active super admin.');
  run('UPDATE leads SET assigned_to=NULL WHERE assigned_to=?', id);
  run('DELETE FROM users WHERE id=?', id);
  audit(u, 'delete_user', 'user', String(id));
  redirect('/admin/users?deleted=1');
}

export async function signOutEverywhere(fd: FormData) {
  const u = await requireUser('users');
  const id = Number(fd.get('id'));
  run('DELETE FROM sessions WHERE user_id=?', id);
  audit(u, 'revoke_sessions', 'user', String(id));
  redirect('/admin/users?saved=1');
}

/** Clears every cached page so admin changes (prices, photos, banners…) show on the site straight away.
 *  The package/destination data itself is built into the app at deploy time (npm run data, then push). */
export async function rebuildData() {
  const u = await requireUser('sync');
  bumpCatalog();
  revalidatePath('/', 'layout');
  audit(u, 'refresh_site', 'sync');
  redirect('/admin/sync?saved=' + encodeURIComponent('Site refreshed.'));
}

export async function clearSessions() {
  const u = await requireUser('sync');
  run('DELETE FROM sessions WHERE expires_at < ?', now());
  audit(u, 'clear_expired_sessions', 'sync');
  redirect('/admin/sync?saved=1');
}
