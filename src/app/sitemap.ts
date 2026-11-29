import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/url';
import { getPackages, getDestinations, isListed } from '@/lib/data';
import { getVisas } from '@/lib/content';
import { THEMES } from '@/data/themes';
import { FOREX_SERVICES } from '@/data/forex';

export const dynamic = 'force-dynamic';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const u = (path: string, priority = 0.6) => ({ url: `${SITE_URL}${path}`, lastModified: now, priority });
  return [
    u('/', 1), u('/holidays', 0.9), u('/holidays/india', 0.9), u('/holidays/international', 0.9), u('/honeymoon', 0.8), u('/group-tours', 0.8),
    u('/customised-holidays', 0.8), u('/deals', 0.8), u('/plan-my-trip', 0.8), u('/visa', 0.9), u('/forex', 0.8), u('/corporate', 0.7),
    u('/travel-insurance', 0.7), u('/about', 0.6), u('/contact', 0.7), u('/faq', 0.5), u('/privacy', 0.2), u('/terms', 0.2),
    ...THEMES.filter((t) => t.key !== 'honeymoon').map((t) => u(`/themes/${t.key}`, 0.6)),
    ...FOREX_SERVICES.map((s) => u(`/forex/${s.slug}`, 0.6)),
    ...getVisas().map((v) => u(`/visa/${v.slug}`, 0.7)),
    ...getDestinations().filter((d) => isListed(d)).map((d) => u(`/destinations/${d.slug}`, d.count ? 0.7 : 0.5)),
    ...getPackages().map((p) => u(`/packages/${p.slug}`, 0.8)),
  ];
}
