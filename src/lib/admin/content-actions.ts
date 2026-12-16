'use server';
import fs from 'node:fs';
import path from 'node:path';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { get, run, now, audit } from '../db';
import { requireUser } from '../auth';
import { sendToSheet } from '../sheet';
import { saveUpload, UPLOAD_DIR } from './media';

const str = (v: FormDataEntryValue | null, max = 500) => String(v ?? '').trim().slice(0, max);
const lines = (v: FormDataEntryValue | null) => String(v ?? '').split('\n').map((x) => x.trim()).filter(Boolean);
const slugify = (s: string) => s.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const done = (to: string) => { revalidatePath('/', 'layout'); redirect(to); };
const err = (to: string, m: string) => redirect(`${to}${to.includes('?') ? '&' : '?'}error=${encodeURIComponent(m)}`);

// ---------- Visa ----------
export async function saveVisa(fd: FormData) {
  const u = await requireUser('visa');
  const original = str(fd.get('original'), 80);
  const name = str(fd.get('name'), 80);
  if (!name) err(original ? `/admin/visa/${original}` : '/admin/visa/new', 'Country name is required.');
  const slug = original || slugify(name);
  if (!original && get('SELECT slug FROM visas WHERE slug=?', slug)) err('/admin/visa/new', 'A visa page for this country already exists.');
  const data = { slug, name, region: str(fd.get('region'), 60) || 'More', image: str(fd.get('image'), 300), mode: str(fd.get('mode'), 160), processing: str(fd.get('processing'), 160), popular: !!fd.get('popular'), notes: lines(fd.get('notes')), extraDocs: lines(fd.get('extraDocs')), fee: str(fd.get('fee'), 120) };
  try { const up = await saveUpload(fd.get('imageFile'), u.id, name); if (up) data.image = up; } catch (e) { err(`/admin/visa/${slug}`, (e as Error).message); }
  const sort = Number(fd.get('sort') || 0);
  run('INSERT INTO visas(slug, data, active, sort) VALUES(?,?,?,?) ON CONFLICT(slug) DO UPDATE SET data=excluded.data, active=excluded.active, sort=excluded.sort', slug, JSON.stringify(data), fd.get('active') ? 1 : 0, sort);
  audit(u, original ? 'edit_visa' : 'create_visa', 'visa', slug);
  done(`/admin/visa/${slug}?saved=1`);
}
export async function deleteVisa(fd: FormData) {
  const u = await requireUser('visa');
  const slug = str(fd.get('slug'), 80);
  run('DELETE FROM visas WHERE slug=?', slug);
  audit(u, 'delete_visa', 'visa', slug);
  done('/admin/visa?deleted=1');
}

// ---------- Forex ----------
export async function saveRates(fd: FormData) {
  const u = await requireUser('forex');
  const codes = fd.getAll('code').map(String);
  let changed = 0;
  for (const c of codes) {
    const v = Number(String(fd.get(`inr_${c}`) || '').replace(/[^\d.]/g, ''));
    if (!Number.isFinite(v) || v <= 0) continue;
    const r = run('UPDATE forex_rates SET inr=?, active=?, sort=? WHERE code=?', v, fd.get(`active_${c}`) ? 1 : 0, Number(fd.get(`sort_${c}`) || 0), c);
    changed += Number(r.changes);
  }
  const code = str(fd.get('new_code'), 3).toUpperCase();
  if (/^[A-Z]{3}$/.test(code) && Number(fd.get('new_inr')) > 0) {
    run('INSERT INTO forex_rates(code, name, flag, inr, sort) VALUES(?,?,?,?,?) ON CONFLICT(code) DO UPDATE SET inr=excluded.inr, name=excluded.name, flag=excluded.flag', code, str(fd.get('new_name'), 60) || code, str(fd.get('new_flag'), 8), Number(fd.get('new_inr')), 99);
  }
  const stamp = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  run("INSERT INTO settings(key, value) VALUES('forexUpdated', ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value", JSON.stringify(stamp));
  audit(u, 'update_forex_rates', 'forex', '', `${changed} rates`);
  done('/admin/forex?saved=1');
}
// bound per row in the page: deleteRate.bind(null, code) — a button's own name/value is replaced by React for server actions
export async function deleteRate(rawCode: string) {
  const u = await requireUser('forex');
  const code = str(rawCode, 3).toUpperCase();
  run('DELETE FROM forex_rates WHERE code=?', code);
  audit(u, 'delete_forex_rate', 'forex', code);
  done('/admin/forex?deleted=1');
}

// ---------- Testimonials ----------
export async function saveTestimonial(fd: FormData) {
  const u = await requireUser('testimonials');
  const id = Number(fd.get('id') || 0);
  const name = str(fd.get('name'), 80); const text = str(fd.get('text'), 1500);
  if (!name || !text) err('/admin/testimonials', 'Name and review text are required.');
  let photo = str(fd.get('photo'), 300);
  try { const up = await saveUpload(fd.get('photoFile'), u.id, name); if (up) photo = up; } catch (e) { err('/admin/testimonials', (e as Error).message); }
  const vals = [name, str(fd.get('location'), 80), str(fd.get('trip'), 120), Math.min(5, Math.max(1, Number(fd.get('rating') || 5))), text, photo, fd.get('active') ? 1 : 0, fd.get('featured') ? 1 : 0] as const;
  if (id) run('UPDATE testimonials SET name=?, location=?, trip=?, rating=?, text=?, photo=?, active=?, featured=? WHERE id=?', ...vals, id);
  else run('INSERT INTO testimonials(name, location, trip, rating, text, photo, active, featured, created_at) VALUES(?,?,?,?,?,?,?,?,?)', ...vals, now());
  audit(u, id ? 'edit_testimonial' : 'create_testimonial', 'testimonial', String(id || ''));
  done(`/admin/testimonials?saved=1`);
}
export async function deleteTestimonial(fd: FormData) {
  const u = await requireUser('testimonials');
  const id = Number(fd.get('id'));
  run('DELETE FROM testimonials WHERE id=?', id);
  audit(u, 'delete_testimonial', 'testimonial', String(id));
  done('/admin/testimonials?deleted=1');
}

// ---------- FAQs ----------
export async function saveFaq(fd: FormData) {
  const u = await requireUser('faqs');
  const id = Number(fd.get('id') || 0);
  const q = str(fd.get('q'), 300); const a = str(fd.get('a'), 3000); const section = str(fd.get('section'), 80) || 'General';
  if (!q || !a) err('/admin/faqs', 'Question and answer are required.');
  if (id) run('UPDATE faqs SET section=?, q=?, a=?, sort=?, active=? WHERE id=?', section, q, a, Number(fd.get('sort') || 0), fd.get('active') ? 1 : 0, id);
  else run('INSERT INTO faqs(section, q, a, sort, active) VALUES(?,?,?,?,1)', section, q, a, Number(fd.get('sort') || 0));
  audit(u, id ? 'edit_faq' : 'create_faq', 'faq', String(id || ''));
  done('/admin/faqs?saved=1');
}
export async function deleteFaq(fd: FormData) {
  const u = await requireUser('faqs');
  const id = Number(fd.get('id'));
  run('DELETE FROM faqs WHERE id=?', id);
  audit(u, 'delete_faq', 'faq', String(id));
  done('/admin/faqs?deleted=1');
}

// ---------- Media ----------
export async function uploadMedia(fd: FormData) {
  const u = await requireUser('media');
  let n = 0;
  try { for (const f of fd.getAll('files')) { if (await saveUpload(f, u.id, str(fd.get('alt'), 200))) n++; } } catch (e) { err('/admin/media', (e as Error).message); }
  audit(u, 'upload_media', 'media', '', `${n} files`);
  redirect(`/admin/media?${n ? 'created=1' : 'error=' + encodeURIComponent('Choose at least one image.')}`);
}
export async function deleteMedia(fd: FormData) {
  const u = await requireUser('media');
  const id = Number(fd.get('id'));
  const m = get<{ file: string }>('SELECT file FROM media WHERE id=?', id);
  if (m) {
    const p = path.join(UPLOAD_DIR, m.file);
    if (p.startsWith(UPLOAD_DIR) && fs.existsSync(p)) fs.rmSync(p);
    run('DELETE FROM media WHERE id=?', id);
    audit(u, 'delete_media', 'media', m.file);
  }
  redirect('/admin/media?deleted=1');
}

// ---------- Settings ----------
const SETTING_KEYS = ['name', 'legalName', 'tagline', 'partnerLine', 'phone', 'whatsapp', 'email', 'address', 'hours', 'mapQuery', 'mapEmbed', 'gstin', 'instagram', 'facebook', 'youtube', 'linkedin', 'announcement', 'announcementLink', 'seoTitle', 'seoDescription', 'leadEmail', 'sheetWebhook', 'sheetTab', 'sheetSecret'];
export async function saveSettings(fd: FormData) {
  const u = await requireUser('settings');
  const hook = str(fd.get('sheetWebhook'), 500);
  if (hook && !/^https:\/\/script\.google\.com\//.test(hook)) err('/admin/settings', 'The Google Sheet link must be the Apps Script web app URL (https://script.google.com/macros/s/…/exec).');
  const ins = 'INSERT INTO settings(key, value) VALUES(?, ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value';
  for (const k of SETTING_KEYS) if (fd.has(k)) run(ins, k, JSON.stringify(str(fd.get(k), k === 'mapEmbed' || k === 'seoDescription' || k === 'sheetWebhook' ? 1500 : 300)));
  audit(u, 'update_settings', 'settings', '');
  done('/admin/settings?saved=1');
}

export async function testSheet() {
  const u = await requireUser('settings');
  let msg = '';
  try {
    await sendToSheet({ kind: 'test', name: 'Test enquiry (you can delete this row)', phone: '0000000000', message: 'Sent from Admin → Site settings to check the Google Sheet link.', source: `test by ${u.name}` }, { throwOnError: true });
  } catch (e) { msg = e instanceof Error ? e.message : 'Could not reach Google.'; }
  audit(u, 'test_sheet', 'settings', msg ? 'failed' : 'ok');
  if (msg) err('/admin/settings', 'Google Sheet test failed: ' + msg);
  redirect('/admin/settings?sheet=ok');
}
