import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import MobileBar from '@/components/MobileBar';
import { StoreProvider } from '@/components/Store';
import { SiteProvider } from '@/components/SiteContext';
import { CompareBar } from '@/components/PkgActions';
import { searchIndex, topDestinations } from '@/lib/data';
import { publicSite } from '@/lib/content';

export const dynamic = 'force-dynamic';

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  const site = publicSite();
  const mega = {
    india: topDestinations('india', ['state', 'city'], 14).map((d) => ({ name: d.name, slug: d.slug, count: d.count })),
    intl: topDestinations('international', ['country', 'city'], 14).map((d) => ({ name: d.name, slug: d.slug, count: d.count })),
    regions: topDestinations('international', ['region'], 10).map((d) => ({ name: d.name, slug: d.slug, count: d.count })),
  };
  return (
    <SiteProvider site={site}>
      <StoreProvider>
        <div className="pb-16 md:pb-0">
          <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:rounded-lg focus:bg-white focus:px-3 focus:py-2">Skip to content</a>
          {site.announcement && (
            <div className="bg-sun-400 px-4 py-2 text-center text-[13px] font-medium text-ink-900">
              {site.announcementLink ? <Link href={site.announcementLink} className="underline-offset-2 hover:underline">{site.announcement} →</Link> : site.announcement}
            </div>
          )}
          <Header index={searchIndex()} mega={mega} />
          <main id="main">{children}</main>
          <Footer />
          <MobileBar />
          <CompareBar />
        </div>
      </StoreProvider>
    </SiteProvider>
  );
}
