'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { get, run, now, audit, bumpCatalog } from '../db';
import { requireUser } from '../auth';
import { saveUpload } from './media';

const num = (v: FormDataEntryValue | null) => { const n = Number(String(v ?? '').replace(/[^\d.]/g, '')); return Number.isFinite(n) && String(v ?? '').trim() !== '' ? Math.round(n) : null; };
const str = (v: FormDataEntryValue | null, max = 500) => String(v ?? '').trim().slice(0, max);
const lines = (v: FormDataEntryValue | null) => String(v ?? '').split('\n').map((x) => x.trim()).filter(Boolean);
const slugify = (s: string) => s.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/** Plain text from the admin → simple HTML paragraphs for the site. */
const toHtml = (t: string) => t.split(/\n{2,}/).map((p) => `<p>${esc(p.trim()).replace(/\n/g, '<br>')}</p>`).filter((p) => p !== '<p></p>').join('');
const fail = (path: string, e: unknown) => redirect(`${path}${path.includes('?') ? '&' : '?'}error=${encodeURIComponent(e instanceof Error ? e.message : String(e))}`);

function refresh() { bumpCatalog(); revalidatePath('/', 'layout'); }

// ---------- Thomas Cook package overrides ----------
export async function togglePackage(fd: FormData) {
  const u = await requireUser('packages');
  const id = str(fd.get('id'), 40);
  const field = str(fd.get('field')) === 'featured' ? 'featured' : 'hidden';
  const cur = get<{ v: number }>(`SELECT ${field} v FROM package_overrides WHERE id=?`, id)?.v || 0;
  run(`INSERT INTO package_overrides(id, ${field}, updated_at) VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET ${field}=excluded.${field}, updated_at=excluded.updated_at`, id, cur ? 0 : 1, now());
  audit(u, `${cur ? 'un' : ''}${field === 'hidden' ? 'hide' : 'feature'}_package`, 'package', id);
  refresh();
  const back = str(fd.get('back'), 400);
  if (back.startsWith('/admin')) redirect(back);
}

export async function savePackageOverride(fd: FormData) {
  const u = await requireUser('packages');
  const id = str(fd.get('id'), 40);
  run(`INSERT INTO package_overrides(id, hidden, featured, price, strike, badge, offer, note, updated_at) VALUES(?,?,?,?,?,?,?,?,?)
       ON CONFLICT(id) DO UPDATE SET hidden=excluded.hidden, featured=excluded.featured, price=excluded.price, strike=excluded.strike, badge=excluded.badge, offer=excluded.offer, note=excluded.note, updated_at=excluded.updated_at`,
    id, fd.get('hidden') ? 1 : 0, fd.get('featured') ? 1 : 0, num(fd.get('price')), num(fd.get('strike')), str(fd.get('badge'), 40) || null, str(fd.get('offer'), 200) || null, str(fd.get('note'), 1000) || null, now());
  audit(u, 'edit_package', 'package', id);
  refresh();
  redirect(`/admin/packages/${id}?saved=1`);
}

export async function resetPackageOverride(fd: FormData) {
  const u = await requireUser('packages');
  const id = str(fd.get('id'), 40);
  run('DELETE FROM package_overrides WHERE id=?', id);
  audit(u, 'reset_package', 'package', id);
  refresh();
  redirect(`/admin/packages/${id}?saved=1`);
}

/** Itinerary / inclusions entered by staff for a Thomas Cook package (fills gaps in harvested data). */
export async function savePackageDetail(fd: FormData) {
  const u = await requireUser('packages');
  const id = str(fd.get('id'), 40);
  const detail = parseDetail(fd);
  run('INSERT INTO package_details(id, data, updated_at) VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET data=excluded.data, updated_at=excluded.updated_at', id, JSON.stringify(detail), now());
  audit(u, 'edit_package_itinerary', 'package', id);
  refresh();
  redirect(`/admin/packages/${id}?saved=1#itinerary`);
}

function parseDetail(fd: FormData) {
  let days: { day: number; title: string; city: string; text: string; meals: string; stay: string }[] = [];
  try { days = JSON.parse(String(fd.get('itinerary') || '[]')); } catch {}
  const hotelLines = lines(fd.get('hotels'));
  return {
    itinerary: days.filter((d) => d.title || d.text).map((d, i) => ({ day: i + 1, title: str(d.title, 160), city: str(d.city, 60), html: toHtml(String(d.text || '').slice(0, 4000)), meals: str(d.meals, 120), stay: d.stay ? `<p>${esc(str(d.stay, 300))}</p>` : '', image: '' })),
    includes: { standard: lines(fd.get('includes')) },
    excludes: { standard: lines(fd.get('excludes')) },
    thingsToNote: lines(fd.get('notes')),
    hotels: hotelLines.length ? { standard: hotelLines.map((h) => { const [name, city = '', stars = ''] = h.split('|').map((x) => x.trim()); return { name, city, stars, nights: 0 }; }) } : {},
  };
}

// ---------- Travel Bellz own packages ----------
export async function saveCustomPackage(fd: FormData) {
  const u = await requireUser('packages');
  let id = str(fd.get('id'), 40);
  const isNew = !id;
  const back = isNew ? '/admin/custom-packages/new' : `/admin/custom-packages/${id}`;
  const name = str(fd.get('name'), 120);
  if (!name) fail(back, 'Package name is required.');
  if (isNew) {
    const n = (get<{ n: number }>("SELECT COUNT(*) n FROM custom_packages")!.n || 0) + 1;
    id = 'TB' + String(1000 + n);
    while (get('SELECT id FROM custom_packages WHERE id=?', id)) id = 'TB' + String(Number(id.slice(2)) + 1);
  }
  const old = get<{ data: string; created_at: string }>('SELECT data, created_at FROM custom_packages WHERE id=?', id);
  const oldData = old ? JSON.parse(old.data) : {};
  let image = str(fd.get('image'), 300);
  try { const up = await saveUpload(fd.get('imageFile'), u.id, name); if (up) image = up; } catch (e) { fail(back, e); }
  // gallery: photos ticked to keep + new uploads, max 8
  const gallery = fd.getAll('gallery').map((x) => str(x, 300)).filter(Boolean);
  for (const f of fd.getAll('galleryFiles')) { try { const up = await saveUpload(f, u.id, name); if (up) gallery.push(up); } catch (e) { fail(back, e); } }
  const scope = str(fd.get('scope')) === 'international' ? 'international' : 'india';
  const cities = lines(fd.get('cities')).map((l) => { const [c, n] = l.split(/[:|,]/).map((x) => x.trim()); return { name: c, nights: Math.max(0, Number(n) || 0), country: scope === 'india' ? 'India' : str(fd.get('country'), 60) }; }).filter((c) => c.name);
  const nights = cities.reduce((s, c) => s + c.nights, 0) || num(fd.get('nights')) || 1;
  const country = scope === 'india' ? 'India' : str(fd.get('country'), 60);
  const state = scope === 'india' ? str(fd.get('state'), 60) : '';
  const countries = scope === 'india' ? ['India'] : [...new Set([country, ...cities.map((c) => c.country)].filter(Boolean))];
  const classes: Record<string, { price: number; strike: number }> = {};
  for (const k of ['standard', 'value', 'premium']) { const p = num(fd.get(`price_${k}`)); if (p) classes[k] = { price: p, strike: num(fd.get(`strike_${k}`)) || 0 }; }
  const price = Math.min(...Object.values(classes).map((c) => c.price), Infinity);
  const firstClass = Object.entries(classes).sort((a, b) => a[1].price - b[1].price)[0];
  const region = scope === 'india' ? 'India' : str(fd.get('region'), 60) || 'More Destinations';
  const pkg = {
    id, slug: `${slugify(name)}-${id.toLowerCase()}`, name, scope, tourType: str(fd.get('tourType')) === 'group' ? 'group' : 'customised',
    nights, days: nights + 1, country, state, countries, cities,
    themes: fd.getAll('themes').map(String), themeNames: [], months: fd.getAll('months').map(String), hubs: lines(fd.get('hubs')),
    price: Number.isFinite(price) ? price : 0, strike: firstClass?.[1].strike || 0, classes,
    rating: 0, reviews: 0, badge: str(fd.get('badge'), 40), offer: str(fd.get('offer'), 200), highlight: str(fd.get('highlight'), 400),
    incl: { flights: !!fd.get('incl_flights'), flightsOptional: !!fd.get('incl_flightsOptional'), hotels: true, sightseeing: !!fd.get('incl_sightseeing'), meals: !!fd.get('incl_meals'), transfers: !!fd.get('incl_transfers'), visa: !!fd.get('incl_visa'), tourManager: !!fd.get('incl_tourManager'), insurance: !!fd.get('incl_insurance') },
    dest: [...new Set([slugify(state), ...cities.map((c) => slugify(c.name)), ...(scope === 'international' ? countries.map(slugify) : []), scope === 'international' ? slugify(region) : ''].filter(Boolean))],
    region, image, gallery: [...new Set(gallery)].slice(0, 8), featured: !!fd.get('featured'), hasItinerary: false,
    detail: { ...parseDetail(fd), inclusionsByClass: {} },
  };
  // keep what this form can't show (multi-country route, highlights, hotel nights, hotel class) — e.g. on the ready-made tours
  const od = oldData.detail || {};
  const sameRoute = Array.isArray(oldData.cities) && oldData.cities.map((c: { name: string; nights: number }) => `${c.name}:${c.nights}`).join('|') === cities.map((c) => `${c.name}:${c.nights}`).join('|');
  if (sameRoute && scope === 'international' && oldData.scope === 'international' && country === oldData.country && region === oldData.region) {
    Object.assign(pkg, { cities: oldData.cities, countries: oldData.countries || pkg.countries, dest: [...new Set([...(oldData.dest || []), ...pkg.dest.filter((s) => !cities.some((c) => slugify(c.name) === s))])] });
  }
  const hotelKey = Object.keys(od.hotels || {})[0] || 'standard';
  const oldHotels: { name: string; nights: number }[] = Object.values(od.hotels || {})[0] as { name: string; nights: number }[] || [];
  const hotels = (pkg.detail.hotels as Record<string, { name: string; nights: number }[]>).standard || [];
  Object.assign(pkg.detail, {
    hotels: hotels.length ? { [hotelKey]: hotels.map((h) => ({ ...h, nights: oldHotels.find((o) => o.name === h.name)?.nights || 0 })) } : {},
    ...(od.sightseeing ? { sightseeing: od.sightseeing } : {}),
    ...(od.tourManager ? { tourManager: od.tourManager } : {}),
  });
  pkg.hasItinerary = pkg.detail.itinerary.length > 0;
  const status = str(fd.get('status')) === 'published' ? 'published' : 'draft';
  run(`INSERT INTO custom_packages(id, data, status, created_at, updated_at) VALUES(?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET data=excluded.data, status=excluded.status, updated_at=excluded.updated_at`,
    id, JSON.stringify({ ...oldData, ...pkg }), status, old?.created_at || now(), now());
  audit(u, isNew ? 'create_custom_package' : 'edit_custom_package', 'custom_package', id, `${name} (${status})`);
  refresh();
  redirect(`/admin/custom-packages/${id}?${isNew ? 'created' : 'saved'}=1`);
}

export async function deleteCustomPackage(fd: FormData) {
  const u = await requireUser('packages');
  const id = str(fd.get('id'), 40);
  run('DELETE FROM custom_packages WHERE id=?', id);
  audit(u, 'delete_custom_package', 'custom_package', id);
  refresh();
  redirect('/admin/custom-packages?deleted=1');
}

export async function duplicateFromThomasCook(fd: FormData) {
  await requireUser('packages');
  const id = str(fd.get('id'), 40);
  redirect(`/admin/custom-packages/new?from=${encodeURIComponent(id)}`);
}

// ---------- Destinations ----------
export async function saveDestination(fd: FormData) {
  const u = await requireUser('destinations');
  const slug = str(fd.get('slug'), 80);
  let image = str(fd.get('image'), 300) || null;
  try { const up = await saveUpload(fd.get('imageFile'), u.id, slug); if (up) image = up; } catch (e) { fail(`/admin/destinations/${slug}`, e); }
  if (fd.get('clearImage')) image = null;
  run(`INSERT INTO destination_overrides(slug, image, featured, intro, updated_at) VALUES(?,?,?,?,?) ON CONFLICT(slug) DO UPDATE SET image=excluded.image, featured=excluded.featured, intro=excluded.intro, updated_at=excluded.updated_at`,
    slug, image, fd.get('featured') ? 1 : 0, str(fd.get('intro'), 2000) || null, now());
  audit(u, 'edit_destination', 'destination', slug);
  refresh();
  redirect(`/admin/destinations/${slug}?saved=1`);
}

// ---------- Banners ----------
export async function saveBanner(fd: FormData) {
  const u = await requireUser('banners');
  const id = num(fd.get('id'));
  const back = id ? `/admin/banners/${id}` : '/admin/banners/new';
  let image = str(fd.get('image'), 300);
  let mobile = str(fd.get('mobile_image'), 300) || null;
  try {
    const up = await saveUpload(fd.get('imageFile'), u.id, 'banner'); if (up) image = up;
    const upm = await saveUpload(fd.get('mobileFile'), u.id, 'banner mobile'); if (upm) mobile = upm;
  } catch (e) { fail(back, e); }
  if (!image) fail(back, 'Please upload a banner image (1920 × 720 recommended).');
  const vals = [str(fd.get('slot'), 40) || 'home', image, mobile, str(fd.get('title'), 140) || null, str(fd.get('subtitle'), 300) || null, str(fd.get('cta_label'), 40) || null, str(fd.get('cta_link'), 300) || null,
    fd.get('show_text') ? 1 : 0, fd.get('active') ? 1 : 0, num(fd.get('sort')) || 0, str(fd.get('starts_at'), 10) || null, str(fd.get('ends_at'), 10) || null] as const;
  let newId = id;
  if (id) run('UPDATE banners SET slot=?, image=?, mobile_image=?, title=?, subtitle=?, cta_label=?, cta_link=?, show_text=?, active=?, sort=?, starts_at=?, ends_at=? WHERE id=?', ...vals, id);
  else newId = Number(run('INSERT INTO banners(slot, image, mobile_image, title, subtitle, cta_label, cta_link, show_text, active, sort, starts_at, ends_at, created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)', ...vals, now()).lastInsertRowid);
  audit(u, id ? 'edit_banner' : 'create_banner', 'banner', String(newId), vals[0]);
  revalidatePath('/', 'layout');
  redirect(`/admin/banners?saved=1`);
}

export async function deleteBanner(fd: FormData) {
  const u = await requireUser('banners');
  const id = num(fd.get('id'));
  if (id) run('DELETE FROM banners WHERE id=?', id);
  audit(u, 'delete_banner', 'banner', String(id));
  revalidatePath('/', 'layout');
  redirect('/admin/banners?deleted=1');
}

export async function toggleBanner(fd: FormData) {
  const u = await requireUser('banners');
  const id = num(fd.get('id'));
  if (id) run('UPDATE banners SET active = 1 - active WHERE id=?', id);
  audit(u, 'toggle_banner', 'banner', String(id));
  revalidatePath('/', 'layout');
  redirect('/admin/banners');
}
