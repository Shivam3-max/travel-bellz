import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/url';

export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/api/', '/wishlist', '/compare'] }], sitemap: `${SITE_URL}/sitemap.xml`, host: SITE_URL };
}
