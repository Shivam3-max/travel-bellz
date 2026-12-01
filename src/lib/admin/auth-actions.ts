'use server';
import { redirect } from 'next/navigation';
import { headers } from 'next/headers';
import { get, run, now, audit } from '../db';
import { createSession, destroySession, hashPassword, verifyPassword, passwordProblem, userCount, currentUser } from '../auth';

// Simple in-memory brute-force guard: 8 failed attempts per email+IP per 15 minutes.
const attempts = new Map<string, { n: number; until: number }>();

export async function loginAction(_: unknown, fd: FormData): Promise<{ error?: string; email?: string }> {
  const email = String(fd.get('email') || '').trim().toLowerCase();
  const pw = String(fd.get('password') || '');
  const ip = (await headers()).get('x-forwarded-for') || 'local';
  const key = email + '|' + ip;
  const a = attempts.get(key);
  if (a && a.n >= 8 && a.until > Date.now()) return { error: 'Too many attempts. Try again in 15 minutes.', email };
  const u = get<{ id: number; name: string; password_hash: string; active: number }>('SELECT id, name, password_hash, active FROM users WHERE email=?', email);
  if (!u || !verifyPassword(pw, u.password_hash)) {
    attempts.set(key, { n: (a && a.until > Date.now() ? a.n : 0) + 1, until: Date.now() + 15 * 60e3 });
    audit(null, 'login_failed', 'user', email);
    return { error: 'Email or password is incorrect.', email };
  }
  if (!u.active) return { error: 'This account is disabled. Ask the super admin.', email };
  attempts.delete(key);
  await createSession(u.id);
  audit({ id: u.id, name: u.name }, 'login', 'user', String(u.id));
  const next = String(fd.get('next') || '/admin');
  redirect(next.startsWith('/admin') ? next : '/admin');
}

export async function setupAction(_: unknown, fd: FormData): Promise<{ error?: string; name?: string; email?: string }> {
  if (userCount() > 0) redirect('/admin/login');
  const name = String(fd.get('name') || '').trim();
  const email = String(fd.get('email') || '').trim().toLowerCase();
  const pw = String(fd.get('password') || '');
  if (!name || !/^\S+@\S+\.\S+$/.test(email)) return { error: 'Enter your name and a valid email.', name, email };
  const p = passwordProblem(pw);
  if (p) return { error: p, name, email };
  if (pw !== fd.get('confirm')) return { error: 'Passwords do not match.', name, email };
  const r = run('INSERT INTO users(name, email, password_hash, role, created_at) VALUES(?,?,?,?,?)', name, email, hashPassword(pw), 'super_admin', now());
  audit({ id: Number(r.lastInsertRowid), name }, 'setup_super_admin', 'user', String(r.lastInsertRowid));
  await createSession(Number(r.lastInsertRowid));
  redirect('/admin?welcome=1');
}

export async function logoutAction() {
  const u = await currentUser();
  if (u) audit(u, 'logout', 'user', String(u.id));
  await destroySession();
  redirect('/admin/login');
}

export async function changePasswordAction(_: unknown, fd: FormData): Promise<{ error?: string; ok?: boolean }> {
  const u = await currentUser();
  if (!u) redirect('/admin/login');
  const row = get<{ password_hash: string }>('SELECT password_hash FROM users WHERE id=?', u.id)!;
  if (!verifyPassword(String(fd.get('current') || ''), row.password_hash)) return { error: 'Current password is incorrect.' };
  const pw = String(fd.get('password') || '');
  const p = passwordProblem(pw);
  if (p) return { error: p };
  if (pw !== fd.get('confirm')) return { error: 'Passwords do not match.' };
  run('UPDATE users SET password_hash=? WHERE id=?', hashPassword(pw), u.id);
  audit(u, 'change_password', 'user', String(u.id));
  return { ok: true };
}
