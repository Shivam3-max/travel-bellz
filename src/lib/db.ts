import 'server-only';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { DATA_DIR } from './paths';
import { site as defaultSite } from './site';
import { VISAS as SEED_VISAS } from '@/data/visa';
import { RATES as SEED_RATES } from '@/data/forex';
import { SEED_FAQS } from '@/data/faqs';
import BANNER_ART from '../../scripts/banners/banners.json';
import SEED_PACKAGES from '@/data/seed-packages.json';

// One SQLite file for all admin-managed data. node:sqlite is built into Node 22+.
const FILE = path.join(DATA_DIR, 'admin.db');

type G = typeof globalThis & { __tbdb?: DatabaseSync };
const g = globalThis as G;

function open() {
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  const db = new DatabaseSync(FILE);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'agent', active INTEGER NOT NULL DEFAULT 1,
      phone TEXT DEFAULT '', created_at TEXT NOT NULL, last_login TEXT
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL, expires_at TEXT NOT NULL, ip TEXT DEFAULT ''
    );
    CREATE TABLE IF NOT EXISTS leads (
      id INTEGER PRIMARY KEY AUTOINCREMENT, created_at TEXT NOT NULL, kind TEXT NOT NULL DEFAULT 'general',
      name TEXT NOT NULL DEFAULT '', phone TEXT NOT NULL DEFAULT '', email TEXT DEFAULT '', context TEXT DEFAULT '',
      message TEXT DEFAULT '', page TEXT DEFAULT '', data TEXT DEFAULT '{}', status TEXT NOT NULL DEFAULT 'new',
      assigned_to INTEGER REFERENCES users(id) ON DELETE SET NULL, follow_up TEXT, value INTEGER DEFAULT 0,
      source TEXT DEFAULT 'website', updated_at TEXT
    );
    CREATE TABLE IF NOT EXISTS lead_notes (
      id INTEGER PRIMARY KEY AUTOINCREMENT, lead_id INTEGER NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL, note TEXT NOT NULL, created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS settings ( key TEXT PRIMARY KEY, value TEXT NOT NULL );
    CREATE TABLE IF NOT EXISTS package_overrides (
      id TEXT PRIMARY KEY, hidden INTEGER DEFAULT 0, featured INTEGER DEFAULT 0, price INTEGER, strike INTEGER,
      badge TEXT, offer TEXT, note TEXT, updated_at TEXT
    );
    CREATE TABLE IF NOT EXISTS custom_packages (
      id TEXT PRIMARY KEY, data TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'draft', created_at TEXT NOT NULL, updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS package_details ( id TEXT PRIMARY KEY, data TEXT NOT NULL, updated_at TEXT NOT NULL );
    CREATE TABLE IF NOT EXISTS destination_overrides (
      slug TEXT PRIMARY KEY, image TEXT, featured INTEGER DEFAULT 0, intro TEXT, updated_at TEXT
    );
    CREATE TABLE IF NOT EXISTS banners (
      id INTEGER PRIMARY KEY AUTOINCREMENT, slot TEXT NOT NULL, image TEXT NOT NULL, mobile_image TEXT,
      title TEXT, subtitle TEXT, cta_label TEXT, cta_link TEXT, show_text INTEGER DEFAULT 1,
      active INTEGER DEFAULT 1, sort INTEGER DEFAULT 0, starts_at TEXT, ends_at TEXT, created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS visas ( slug TEXT PRIMARY KEY, data TEXT NOT NULL, active INTEGER DEFAULT 1, sort INTEGER DEFAULT 0 );
    CREATE TABLE IF NOT EXISTS forex_rates ( code TEXT PRIMARY KEY, name TEXT NOT NULL, flag TEXT, inr REAL NOT NULL, sort INTEGER DEFAULT 0, active INTEGER DEFAULT 1 );
    CREATE TABLE IF NOT EXISTS testimonials (
      id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, location TEXT, trip TEXT, rating INTEGER DEFAULT 5,
      text TEXT NOT NULL, photo TEXT, active INTEGER DEFAULT 1, featured INTEGER DEFAULT 0, created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS faqs ( id INTEGER PRIMARY KEY AUTOINCREMENT, section TEXT NOT NULL, q TEXT NOT NULL, a TEXT NOT NULL, sort INTEGER DEFAULT 0, active INTEGER DEFAULT 1 );
    CREATE TABLE IF NOT EXISTS media ( id INTEGER PRIMARY KEY AUTOINCREMENT, file TEXT NOT NULL UNIQUE, original TEXT, mime TEXT, size INTEGER, alt TEXT, created_at TEXT NOT NULL, user_id INTEGER );
    CREATE TABLE IF NOT EXISTS audit (
      id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER, user_name TEXT, action TEXT NOT NULL,
      entity TEXT, entity_id TEXT, details TEXT, created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS leads_status ON leads(status);
    CREATE INDEX IF NOT EXISTS leads_created ON leads(created_at);
    CREATE INDEX IF NOT EXISTS audit_created ON audit(created_at);
  `);
  seed(db);
  return db;
}

function seed(db: DatabaseSync) {
  const now = new Date().toISOString();
  const has = (sql: string) => (db.prepare(sql).get() as { n: number }).n > 0;
  if (!has('SELECT COUNT(*) n FROM settings')) {
    const ins = db.prepare('INSERT INTO settings(key, value) VALUES(?, ?)');
    const s = {
      name: defaultSite.name, legalName: defaultSite.legalName, tagline: defaultSite.tagline, partnerLine: defaultSite.partnerLine,
      phone: defaultSite.phone, whatsapp: defaultSite.whatsapp, email: defaultSite.email, address: defaultSite.address,
      hours: defaultSite.hours, mapQuery: defaultSite.mapQuery, mapEmbed: '', gstin: '',
      instagram: '', facebook: '', youtube: '', linkedin: '',
      announcement: '', announcementLink: '', seoTitle: '', seoDescription: '',
      leadEmail: '', forexUpdated: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
    };
    for (const [k, v] of Object.entries(s)) ins.run(k, JSON.stringify(v));
    ins.run('catalog_v', JSON.stringify(1));
  }
  if (!has('SELECT COUNT(*) n FROM visas')) {
    const ins = db.prepare('INSERT INTO visas(slug, data, active, sort) VALUES(?, ?, 1, ?)');
    SEED_VISAS.forEach((v, i) => ins.run(v.slug, JSON.stringify(v), i));
  }
  if (!has('SELECT COUNT(*) n FROM forex_rates')) {
    const ins = db.prepare('INSERT INTO forex_rates(code, name, flag, inr, sort) VALUES(?, ?, ?, ?, ?)');
    SEED_RATES.forEach((r, i) => ins.run(r.code, r.name, r.flag, r.inr, i));
  }
  if (!has('SELECT COUNT(*) n FROM faqs')) {
    const ins = db.prepare('INSERT INTO faqs(section, q, a, sort) VALUES(?, ?, ?, ?)');
    SEED_FAQS.forEach((f, i) => ins.run(f.section, f.q, f.a, i));
  }
  // designed hero banners (public/img/banners) — loaded once, on a brand-new database; after that the admin owns them
  if (!has("SELECT COUNT(*) n FROM settings WHERE key='banners_seeded'")) {
    if (!has('SELECT COUNT(*) n FROM banners')) {
      const ins = db.prepare('INSERT INTO banners(slot, image, mobile_image, title, subtitle, cta_label, cta_link, show_text, active, sort, created_at) VALUES(?,?,?,?,?,NULL,?,1,1,?,?)');
      for (const b of BANNER_ART.banners as { id: string; slot: string; sort?: number; title?: string; subtitle?: string; link?: string }[])
        ins.run(b.slot, `/img/banners/${b.id}.jpg`, `/img/banners/${b.id}-m.jpg`, b.title ?? null, b.subtitle ?? null, b.link ?? null, b.sort ?? 0, now);
    }
    db.prepare("INSERT INTO settings(key, value) VALUES('banners_seeded', 'true')").run();
  }
  // the WhatsApp line used to default to the call number; move sites still on that old default to the real WhatsApp
  // number, once (a number set in Admin › Settings is left alone)
  if (!has("SELECT COUNT(*) n FROM settings WHERE key='whatsapp_v2'")) {
    db.prepare("UPDATE settings SET value=? WHERE key='whatsapp' AND value IN (?, ?, '\"\"')").run(JSON.stringify(defaultSite.whatsapp), JSON.stringify('919167462168'), JSON.stringify('+919167462168'));
    db.prepare("INSERT INTO settings(key, value) VALUES('whatsapp_v2', 'true')").run();
  }
  // ready-made tour packages shipped with the code (src/data/seed-packages.json). Each one is added once, on the first start
  // after the deploy that brings it; after that the admin owns it, so edits stay and a deleted package does not come back.
  let addedPackages = 0;
  const seededPkg = db.prepare('SELECT 1 FROM settings WHERE key=?');
  const markPkg = db.prepare("INSERT OR IGNORE INTO settings(key, value) VALUES(?, 'true')");
  const insPkg = db.prepare("INSERT OR IGNORE INTO custom_packages(id, data, status, created_at, updated_at) VALUES(?, ?, 'published', ?, ?)");
  for (const p of SEED_PACKAGES as { id: string }[]) {
    const key = `seeded_package:${p.id}`;
    if (seededPkg.get(key)) continue;
    addedPackages += Number(insPkg.run(p.id, JSON.stringify(p), now, now).changes);
    markPkg.run(key);
  }
  if (addedPackages) db.prepare("UPDATE settings SET value = CAST(CAST(value AS INTEGER) + 1 AS TEXT) WHERE key='catalog_v'").run();
  // import enquiries saved before the database existed
  const legacy = path.join(DATA_DIR, 'leads.jsonl');
  if (fs.existsSync(legacy) && !has('SELECT COUNT(*) n FROM leads')) {
    const ins = db.prepare('INSERT INTO leads(created_at, kind, name, phone, email, context, message, page, data) VALUES(?,?,?,?,?,?,?,?,?)');
    for (const line of fs.readFileSync(legacy, 'utf8').split('\n').filter(Boolean)) {
      try {
        const l = JSON.parse(line);
        ins.run(l.at || now, l.kind || 'general', l.name || '', l.phone || '', l.email || '', l.context || '', l.message || '', l.page || '', line);
      } catch {}
    }
  }
}

export function db(): DatabaseSync {
  if (!g.__tbdb) g.__tbdb = open();
  return g.__tbdb;
}

export const now = () => new Date().toISOString();

/** Run a statement and return rows with a typed shape. */
export const all = <T>(sql: string, ...params: (string | number | null)[]) => db().prepare(sql).all(...params).map((r) => ({ ...r })) as T[];
export const get = <T>(sql: string, ...params: (string | number | null)[]) => { const r = db().prepare(sql).get(...params); return (r ? { ...r } : undefined) as T | undefined; };
export const run = (sql: string, ...params: (string | number | null)[]) => db().prepare(sql).run(...params);

export function audit(user: { id: number; name: string } | null, action: string, entity = '', entityId = '', details = '') {
  run('INSERT INTO audit(user_id, user_name, action, entity, entity_id, details, created_at) VALUES(?,?,?,?,?,?,?)',
    user?.id ?? null, user?.name ?? 'system', action, entity, String(entityId), details.slice(0, 1000), now());
}

export function bumpCatalog() {
  const v = Number(JSON.parse(get<{ value: string }>("SELECT value FROM settings WHERE key='catalog_v'")?.value || '1')) + 1;
  run("INSERT INTO settings(key, value) VALUES('catalog_v', ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value", JSON.stringify(v));
}
