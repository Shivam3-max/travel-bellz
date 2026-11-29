import type { Metadata } from 'next';
import Listing from '@/components/Listing';
import { HeroSlot, Breadcrumbs } from '@/components/ui';
import { deals, type Query } from '@/lib/data';

export const metadata: Metadata = { title: 'Holiday Deals & Offers', description: 'Live discounts and offers on Thomas Cook holiday packages — book through Travel Bellz, Panchkula.' };
export default async function Deals({ searchParams }: { searchParams: Promise<Query> }) {
  const q = await searchParams;
  return (
    <>
      <HeroSlot slot="deals" size="sm" eyebrow="Deals & offers" title="Holiday deals, updated with the catalogue" sub="Discounts on Thomas Cook packages, sorted biggest saving first. Offers are subject to availability." />
      <div className="container-x py-8">
        <Breadcrumbs items={[['Home', '/'], ['Holidays', '/holidays'], ['Deals']]} />
        <div className="mt-6"><Listing base={deals()} query={{ sort: 'discount', ...q }} path="/deals" hide={['deal']} label="packages on offer" /></div>
      </div>
    </>
  );
}
