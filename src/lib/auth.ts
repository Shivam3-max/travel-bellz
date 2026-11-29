import 'server-only';
import crypto from 'node:crypto';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { all, get, run, now, audit } from './db';

export type Role = 'super_admin' | 'manager' | 'agent';
export type User = { id: number; name: string; email: string; role: Role; active: number; phone: string; created_at: string; last_login: string | null };

export const ROLE_LABEL: Record<Role, string> = { super_admin: 'Super Admin', manager: 'Manager', agent: 'Travel Agent' };
const COOKIE = 'tb_admin';
const DAYS = 7;

/** What each role may open. Super admin can do everything. */
export const PERMS: Record<string, Role[]> = {
  dashboard: ['super_admin', 'manager', 'agent'],
  leads: ['super_admin', 'manager', 'agent'],
  packages: ['super_admin', 'manager'],
  destinations: ['super_admin', 'manager'],
  banners: ['super_admin', 'manager'],
  visa: ['super_admin', 'manager'],
  forex: ['super_admin', 'manager'],
  testimonials: ['super_admin', 'manager'],
  faqs: ['super_admin', 'manager'],
  media: ['super_admin', 'manager'],
  users: ['super_admin'],
  settings: ['super_admin'],
  activity: ['super_admin'],
  sync: ['super_admin'],
};
export const can = (u: Pick<User, 'role'> | null | undefined, area: string) => !!u && (PERMS[area] || ['super_admin']).includes(u.role);

export function hashPassword(pw: string) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(pw, salt, 64).toString('hex');
  return `scrypt$${salt}$${hash}`;
}
export function verifyPassword(pw: string, stored: string) {
  const [, salt, hash] = stored.split('$');
  if (!salt || !hash) return false;
  const test = crypto.scryptSync(pw, salt, 64);
  const known = Buffer.from(hash, 'hex');
  return known.length === test.length && crypto.timingSafeEqual(known, test);
}
export const passwordProblem = (pw: string) =>
  pw.length < 10 ? 'Use at least 10 characters.' : !/[A-Za-z]/.test(pw) || !/\d/.test(pw) ? 'Use letters and numbers.' : '';

export const userCount = () => get<{ n: number }>('SELECT COUNT(*) n FROM users')!.n;

export async function createSession(userId: number) {
  const token = crypto.randomBytes(32).toString('hex');
  const exp = new Date(Date.now() + DAYS * 864e5);
  const ip = (await headers()).get('x-forwarded-for') || '';
  run('INSERT INTO sessions(token, user_id, created_at, expires_at, ip) VALUES(?,?,?,?,?)', token, userId, now(), exp.toISOString(), ip);
  run('UPDATE users SET last_login=? WHERE id=?', now(), userId);
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', expires: exp });
}

export async function destroySession() {
  const c = await cookies();
  const t = c.get(COOKIE)?.value;
  if (t) run('DELETE FROM sessions WHERE token=?', t);
  c.delete(COOKIE);
}

export async function currentUser(): Promise<User | null> {
  const t = (await cookies()).get(COOKIE)?.value;
  if (!t) return null;
  const u = get<User & { expires_at: string }>(
    'SELECT u.id, u.name, u.email, u.role, u.active, u.phone, u.created_at, u.last_login, s.expires_at FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token=?', t);
  if (!u || !u.active || u.expires_at < now()) return null;
  return u;
}

/** Use at the top of every admin page / action. Redirects to login when signed out, to dashboard when not allowed. */
export async function requireUser(area = 'dashboard'): Promise<User> {
  const u = await currentUser();
  if (!u) redirect(userCount() === 0 ? '/admin/setup' : '/admin/login');
  if (!can(u, area)) redirect('/admin?denied=' + area);
  return u;
}

export const listUsers = () => all<User>('SELECT id, name, email, role, active, phone, created_at, last_login FROM users ORDER BY role, name');
export { audit };
