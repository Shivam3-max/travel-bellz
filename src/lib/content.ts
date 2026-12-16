import 'server-only';
import { all, get } from './db';
import type { Visa } from '@/data/visa';

export type Settings = {
  name: string; legalName: string; tagline: string; partnerLine: string; phone: string; whatsapp: string; email: string;
  address: string; hours: string; mapQuery: string; mapEmbed: string; gstin: string;
  instagram: string; facebook: string; youtube: string; linkedin: string;
  announcement: string; announcementLink: string; seoTitle: string; seoDescription: string; leadEmail: string; forexUpdated: string;
  sheetWebhook?: string; sheetTab?: string; sheetSecret?: string;
};

export function getSettings(): Settings {
  const rows = all<{ key: string; value: string }>('SELECT key, value FROM settings');
  const o: Record<string, unknown> = {};
  for (const r of rows) { try { o[r.key] = JSON.parse(r.value); } catch { o[r.key] = r.value; } }
  return o as Settings;
}

/** The subset of settings client components need (passed through SiteProvider). */
export type PublicSite = Pick<Settings, 'name' | 'legalName' | 'partnerLine' | 'phone' | 'whatsapp' | 'email' | 'address' | 'hours' | 'mapQuery' | 'announcement' | 'announcementLink' | 'instagram' | 'facebook' | 'youtube' | 'linkedin'> & { phoneHref: string };
export function publicSite(): PublicSite {
  const s = getSettings();
  return {
    name: s.name, legalName: s.legalName, partnerLine: s.partnerLine, phone: s.phone, whatsapp: String(s.whatsapp || '').replace(/\D/g, ''),
    email: s.email, address: s.address, hours: s.hours, mapQuery: s.mapQuery, announcement: s.announcement, announcementLink: s.announcementLink,
    instagram: s.instagram, facebook: s.facebook, youtube: s.youtube, linkedin: s.linkedin,
    phoneHref: 'tel:' + String(s.phone || '').replace(/[^\d+]/g, ''),
  };
}

export const getVisas = (includeHidden = false) =>
  all<{ slug: string; data: string; active: number }>(`SELECT slug, data, active FROM visas ${includeHidden ? '' : 'WHERE active=1'} ORDER BY sort, slug`)
    .map((r) => ({ ...(JSON.parse(r.data) as Visa), active: !!r.active }));
export const getVisa = (slug: string) => getVisas().find((v) => v.slug === slug);

export type Rate = { code: string; name: string; flag: string; inr: number };
export const getRates = () => all<Rate>('SELECT code, name, flag, inr FROM forex_rates WHERE active=1 ORDER BY sort, code');

export type Faq = { id: number; section: string; q: string; a: string; sort: number; active: number };
export const getFaqs = () => all<Faq>('SELECT * FROM faqs WHERE active=1 ORDER BY sort, id');

export type Testimonial = { id: number; name: string; location: string; trip: string; rating: number; text: string; photo: string; active: number; featured: number; created_at: string };
export const getTestimonials = (featuredOnly = false) =>
  all<Testimonial>(`SELECT * FROM testimonials WHERE active=1 ${featuredOnly ? 'AND featured=1' : ''} ORDER BY featured DESC, id DESC`);

export type Banner = { id: number; slot: string; image: string; mobile_image: string | null; title: string | null; subtitle: string | null; cta_label: string | null; cta_link: string | null; show_text: number; active: number; sort: number; starts_at: string | null; ends_at: string | null };
/** Active banners for a page slot, respecting optional start/end dates. */
export function getBanners(slot: string): Banner[] {
  const today = new Date().toISOString().slice(0, 10);
  return all<Banner>('SELECT * FROM banners WHERE slot=? AND active=1 ORDER BY sort, id DESC', slot)
    .filter((b) => (!b.starts_at || b.starts_at <= today) && (!b.ends_at || b.ends_at >= today));
}

export type DestOverride = { slug: string; image: string | null; featured: number; intro: string | null };
export const getDestOverrides = () => all<DestOverride>('SELECT slug, image, featured, intro FROM destination_overrides');
export const getDestOverride = (slug: string) => get<DestOverride>('SELECT slug, image, featured, intro FROM destination_overrides WHERE slug=?', slug);

/** Page slots that can carry a hero banner, with labels for the admin. */
export const BANNER_SLOTS: { slot: string; label: string }[] = [
  { slot: 'home', label: 'Home page (carousel)' },
  { slot: 'holidays', label: 'All holidays' },
  { slot: 'india', label: 'India holidays' },
  { slot: 'international', label: 'International holidays' },
  { slot: 'honeymoon', label: 'Honeymoon' },
  { slot: 'group-tours', label: 'Group tours' },
  { slot: 'customised', label: 'Customised holidays' },
  { slot: 'deals', label: 'Deals & offers' },
  { slot: 'themes', label: 'Theme pages' },
  { slot: 'destinations', label: 'Destination pages (default)' },
  { slot: 'plan', label: 'Plan My Trip' },
  { slot: 'visa', label: 'Visa' },
  { slot: 'forex', label: 'Forex' },
  { slot: 'corporate', label: 'Corporate & MICE' },
  { slot: 'insurance', label: 'Travel insurance' },
  { slot: 'about', label: 'About us' },
  { slot: 'contact', label: 'Contact' },
];
