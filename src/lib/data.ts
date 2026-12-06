import 'server-only';
import fs from 'node:fs';
import path from 'node:path';
import pkgJson from '@/data/generated/packages.json';
import destJson from '@/data/generated/destinations.json';
import type { Pkg, Dest, PkgDetail, Facets } from './types';
import { all, get } from './db';

const BASE_PKGS = pkgJson as unknown as Pkg[];
const BASE_DESTS = destJson as unknown as Dest[];
const slugify = (s: string) => s.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

type Catalog = { v: number; pkgs: Pkg[]; byId: Map<string, Pkg>; bySlug: Map<string, Pkg>; dests: Dest[]; destBySlug: Map<string, Dest> };
type G = typeof globalThis & { __tbCatalog?: Catalog };
const g = globalThis as G;

type Override = { id: string; hidden: number; featured: number; price: number | null; strike: number | null; badge: string | null; offer: string | null };
type CustomRow = { id: string; data: string };

/** Builds the live catalogue: Thomas Cook packages + admin overrides + Travel Bellz custom packages. Cached until the admin changes something. */
function catalog(): Catalog {
  const v = Number(get<{ value: string }>("SELECT value FROM settings WHERE key='catalog_v'")?.value || 1);
  if (g.__tbCatalog && g.__tbCatalog.v === v) return g.__tbCatalog;
  const ov = new Map(all<Override>('SELECT * FROM package_overrides').map((o) => [o.id, o]));
  const pkgs: Pkg[] = [];
  for (const base of BASE_PKGS) {
    const o = ov.get(base.id);
    if (o?.hidden) continue;
    pkgs.push(o ? { ...base, price: o.price ?? base.price, strike: o.strike ?? base.strike, badge: o.badge ?? base.badge, offer: o.offer ?? base.offer, featured: !!o.featured } : base);
  }
  for (const r of all<CustomRow>("SELECT id, data FROM custom_packages WHERE status='published'")) {
    try {
      const c = JSON.parse(r.data) as Pkg;
      const o = ov.get(r.id);
      pkgs.unshift({ ...c, id: r.id, custom: true, featured: !!o?.featured || !!c.featured });
    } catch {}
  }
  const dov = new Map(all<{ slug: string; image: string | null; featured: number; intro: string | null }>('SELECT * FROM destination_overrides').map((d) => [d.slug, d]));
  // rank = the destination's original popularity, so menus and grids keep a sensible order (and stay filled) even before packages are added
  const dests: Dest[] = BASE_DESTS.map((d) => { const o = dov.get(d.slug); return o ? { ...d, rank: d.count, image: o.image || d.image, featured: !!o.featured, intro: o.intro || '' } : { ...d, rank: d.count }; });
  // destinations introduced only by custom packages
  for (const p of pkgs.filter((x) => x.custom)) for (const s of p.dest) if (!dests.some((d) => d.slug === s)) {
    const name = p.cities.find((c) => slugify(c.name) === s)?.name || p.countries.find((c) => slugify(c) === s) || p.state;
    if (name) dests.push({ slug: s, name, kind: 'city', scope: p.scope, parent: p.scope === 'india' ? p.state : p.country, count: 0, minPrice: 0, image: '', rank: 0 });
  }
  for (const d of dests) { const ps = pkgs.filter((p) => p.dest.includes(d.slug)); d.count = ps.length; d.minPrice = Math.min(...ps.map((p) => p.price).filter(Boolean), Infinity); if (!Number.isFinite(d.minPrice)) d.minPrice = 0; }
  dests.sort((a, b) => Number(!!b.featured) - Number(!!a.featured) || b.count - a.count || (b.rank || 0) - (a.rank || 0));
  g.__tbCatalog = { v, pkgs, byId: new Map(pkgs.map((p) => [p.id, p])), bySlug: new Map(pkgs.map((p) => [p.slug, p])), dests, destBySlug: new Map(dests.map((d) => [d.slug, d])) };
  return g.__tbCatalog;
}

export const getPackages = () => catalog().pkgs;
export const getDestinations = () => catalog().dests;
export const basePackages = () => BASE_PKGS;
export const getPackage = (slug: string) => catalog().bySlug.get(slug) || catalog().byId.get(slug.toUpperCase()) || catalog().byId.get(slug);
export const getPackageById = (id: string) => catalog().byId.get(id);
export const getDest = (slug: string) => catalog().destBySlug.get(slug);
export const featuredPackages = () => getPackages().filter((p) => p.featured);

export function getDetail(id: string): PkgDetail | null {
  let base: PkgDetail | null = null;
  try { base = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'data/packages', id + '.json'), 'utf8')); } catch {}
  const custom = get<{ data: string }>('SELECT data FROM custom_packages WHERE id=?', id);
  if (custom) { try { const c = JSON.parse(custom.data); return { id, inclusionsByClass: {}, ...c.detail }; } catch {} }
  const extra = get<{ data: string }>('SELECT data FROM package_details WHERE id=?', id);
  if (extra) {
    try {
      const e = JSON.parse(extra.data) as Partial<PkgDetail>;
      const merged: PkgDetail = { ...(base || { id, inclusionsByClass: {} }) };
      for (const [k, val] of Object.entries(e)) if (Array.isArray(val) ? val.length : val && (typeof val !== 'object' || Object.keys(val).length)) (merged as Record<string, unknown>)[k] = val;
      return merged;
    } catch {}
  }
  return base;
}

export type Query = {
  q?: string; scope?: string; type?: string; dest?: string; theme?: string; region?: string;
  dur?: string; budget?: string; month?: string; hub?: string; incl?: string; sort?: string; deal?: string; page?: string;
};

export const DURATIONS = [
  { key: '1-3', label: 'Up to 3 nights', min: 0, max: 3 },
  { key: '4-6', label: '4–6 nights', min: 4, max: 6 },
  { key: '7-9', label: '7–9 nights', min: 7, max: 9 },
  { key: '10-14', label: '10–14 nights', min: 10, max: 14 },
  { key: '15+', label: '15+ nights', min: 15, max: 999 },
];
export const BUDGETS = [
  { key: 'u25', label: 'Under ₹25,000', min: 0, max: 25000 },
  { key: '25-50', label: '₹25,000 – ₹50,000', min: 25000, max: 50000 },
  { key: '50-100', label: '₹50,000 – ₹1 lakh', min: 50000, max: 100000 },
  { key: '100-200', label: '₹1 – 2 lakh', min: 100000, max: 200000 },
  { key: '200+', label: 'Above ₹2 lakh', min: 200000, max: 1e9 },
];
export const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9 ]/g, ' ');

export function matches(p: Pkg, q: Query, skip?: keyof Query) {
  if (q.q && skip !== 'q') {
    const words = norm(q.q).split(/\s+/).filter(Boolean);
    const hay = norm([p.name, p.state, p.country, p.region, ...p.countries, ...p.cities.map((c) => c.name), ...p.themes, ...p.themeNames, p.tourType === 'group' ? 'group tour' : 'customised private', p.scope].join(' '));
    if (!words.every((w) => hay.includes(w) || (w.endsWith('s') && hay.includes(w.slice(0, -1))))) return false;
  }
  if (q.scope && skip !== 'scope' && p.scope !== q.scope) return false;
  if (q.type && skip !== 'type' && p.tourType !== q.type) return false;
  if (q.dest && skip !== 'dest' && !p.dest.includes(q.dest)) return false;
  if (q.region && skip !== 'region' && p.region !== q.region) return false;
  if (q.theme && skip !== 'theme' && !q.theme.split(',').some((t) => p.themes.includes(t))) return false;
  if (q.dur && skip !== 'dur') {
    const ds = q.dur.split(',').map((k) => DURATIONS.find((d) => d.key === k)).filter(Boolean);
    if (ds.length && !ds.some((d) => p.nights >= d!.min && p.nights <= d!.max)) return false;
  }
  if (q.budget && skip !== 'budget') {
    const bs = q.budget.split(',').map((k) => BUDGETS.find((b) => b.key === k)).filter(Boolean);
    if (bs.length && !bs.some((b) => p.price > 0 && p.price >= b!.min && p.price < b!.max)) return false;
  }
  if (q.month && skip !== 'month' && !q.month.split(',').some((m) => p.months.includes(m))) return false;
  if (q.hub && skip !== 'hub' && !p.hubs.includes(q.hub)) return false;
  if (q.incl && skip !== 'incl') {
    for (const k of q.incl.split(',')) if (!(p.incl as Record<string, boolean>)[k]) return false;
  }
  if (q.deal && skip !== 'deal' && !(p.strike > p.price || p.offer)) return false;
  return true;
}

export function sortPkgs(list: Pkg[], sort?: string) {
  const l = [...list];
  switch (sort) {
    case 'price-asc': return l.sort((a, b) => (a.price || 9e9) - (b.price || 9e9));
    case 'price-desc': return l.sort((a, b) => b.price - a.price);
    case 'duration': return l.sort((a, b) => a.nights - b.nights);
    case 'rating': return l.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
    case 'discount': return l.sort((a, b) => discount(b) - discount(a));
    default: return l.sort((a, b) => b.reviews - a.reviews);
  }
}

export const discount = (p: Pkg) => (p.strike > p.price && p.price ? Math.round((1 - p.price / p.strike) * 100) : 0);

export function search(q: Query, base: Pkg[] = getPackages()) {
  const list = sortPkgs(base.filter((p) => matches(p, q)), q.sort);
  return list;
}

export function facets(q: Query, base: Pkg[] = getPackages()): Facets {
  const count = <T extends string>(key: keyof Query, values: T[], test: (p: Pkg, v: T) => boolean) => {
    const pool = base.filter((p) => matches(p, q, key));
    return values.map((v) => ({ value: v, count: pool.filter((p) => test(p, v)).length }));
  };
  const themeKeys = ['honeymoon', 'family', 'luxury', 'pilgrimage', 'adventure', 'wildlife', 'youth', 'festive', 'winter', 'cruise', 'seniors'];
  const hubPool = base.filter((p) => matches(p, q, 'hub'));
  const hubCount: Record<string, number> = {};
  hubPool.forEach((p) => p.hubs.forEach((h) => (hubCount[h] = (hubCount[h] || 0) + 1)));
  const regionPool = base.filter((p) => matches(p, q, 'region'));
  const regionCount: Record<string, number> = {};
  regionPool.forEach((p) => (regionCount[p.region] = (regionCount[p.region] || 0) + 1));
  return {
    scope: count('scope', ['india', 'international'], (p, v) => p.scope === v),
    type: count('type', ['group', 'customised'], (p, v) => p.tourType === v),
    theme: count('theme', themeKeys, (p, v) => p.themes.includes(v)).filter((x) => x.count),
    dur: count('dur', DURATIONS.map((d) => d.key), (p, v) => { const d = DURATIONS.find((x) => x.key === v)!; return p.nights >= d.min && p.nights <= d.max; }),
    budget: count('budget', BUDGETS.map((b) => b.key), (p, v) => { const b = BUDGETS.find((x) => x.key === v)!; return p.price > 0 && p.price >= b.min && p.price < b.max; }),
    month: count('month', MONTHS, (p, v) => p.months.includes(v)),
    incl: count('incl', ['flights', 'visa', 'tourManager', 'transfers'], (p, v) => (p.incl as Record<string, boolean>)[v]),
    hubs: Object.entries(hubCount).sort((a, b) => b[1] - a[1]).map(([value, count]) => ({ value, count })),
    region: Object.entries(regionCount).sort((a, b) => b[1] - a[1]).map(([value, count]) => ({ value, count })),
  };
}

/** A destination is shown on menus, grids and search when it has packages, or is one of the catalogue's standard destinations. */
export const isListed = (d: Dest, min = 1) => d.count >= min || (d.rank || 0) >= min || !!d.featured;

export const topDestinations = (scope: 'india' | 'international', kinds: string[], n = 12) =>
  getDestinations().filter((d) => d.scope === scope && kinds.includes(d.kind) && isListed(d)).slice(0, n);

export const deals = () => sortPkgs(getPackages().filter((p) => discount(p) >= 5 || p.offer), 'discount');

export function similar(p: Pkg, n = 6) {
  const score = (o: Pkg) =>
    (o.dest.filter((d) => p.dest.includes(d)).length * 3) + (o.tourType === p.tourType ? 1 : 0) + (o.themes.filter((t) => p.themes.includes(t)).length);
  return getPackages().filter((o) => o.id !== p.id).map((o) => [o, score(o)] as const).filter(([, s]) => s > 2).sort((a, b) => b[1] - a[1]).slice(0, n).map(([o]) => o);
}

export const searchIndex = () => {
  const dests = getDestinations().filter((d) => isListed(d)).map((d) => ({ t: 'dest' as const, label: d.name, sub: d.kind === 'city' ? d.parent : d.kind === 'region' ? 'Region' : d.kind === 'state' ? 'India' : d.parent, href: `/destinations/${d.slug}`, n: d.count }));
  return dests;
};
