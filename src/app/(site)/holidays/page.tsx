import type { Metadata } from 'next';
import Listing from '@/components/Listing';
import { HeroSlot, Breadcrumbs } from '@/components/ui';
import { getPackages, type Query } from '@/lib/data';

export const metadata: Metadata = { title: 'All Holiday Packages', description: 'Search and filter every Thomas Cook holiday package — India and international, group tours and customised holidays.' };

export default async function Holidays({ searchParams }: { searchParams: Promise<Query> }) {
  const q = await searchParams;
  return (
    <>
      <HeroSlot slot="holidays" size="sm" eyebrow="Holiday packages" title={q.q ? `Holidays matching “${q.q}”` : 'Every holiday, one search'} sub="Filter by budget, duration, month, theme and departure city. Every package is a Thomas Cook original." />
      <div className="container-x py-8">
        <Breadcrumbs items={[['Home', '/'], ['Holidays']]} />
        <div className="mt-6"><Listing base={getPackages()} query={q} path="/holidays" /></div>
      </div>
    </>
  );
}
