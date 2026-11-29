import type { Metadata } from 'next';
import { Inter, Poppins, Barlow_Condensed, Jost } from 'next/font/google';
import './globals.css';
import { getSettings } from '@/lib/content';
import { SITE_URL } from '@/lib/url';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const logoFont = Barlow_Condensed({ subsets: ['latin'], weight: ['700'], variable: '--font-logo', display: 'swap' });
const tagFont = Jost({ subsets: ['latin'], weight: ['500'], variable: '--font-tag', display: 'swap' });
const poppins = Poppins({ subsets: ['latin'], weight: ['500', '600', '700'], variable: '--font-poppins', display: 'swap' });

export async function generateMetadata(): Promise<Metadata> {
  const s = getSettings();
  return {
    title: { default: s.seoTitle || 'Travel Bellz — Holidays, Visa & Forex | Thomas Cook Partner, Panchkula', template: '%s | Travel Bellz' },
    description: s.seoDescription || 'Thomas Cook holiday packages, tailor-made trips, visa services, forex and corporate travel — planned by Travel Bellz, Panchkula. Authorised Thomas Cook India franchise partner.',
    metadataBase: new URL(SITE_URL),
    icons: { icon: '/favicon.svg' },
    openGraph: { type: 'website', siteName: 'Travel Bellz', locale: 'en_IN', images: [{ url: '/og.jpg', width: 1200, height: 630, alt: 'Travel Bellz — holidays, visa & forex, Panchkula' }] },
    twitter: { card: 'summary_large_image', images: ['/og.jpg'] },
  };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${inter.variable} ${poppins.variable} ${logoFont.variable} ${tagFont.variable}`}>
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
