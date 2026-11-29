import type { Metadata } from 'next';
import { HeroSlot, Breadcrumbs } from '@/components/ui';
export const metadata: Metadata = { title: 'Terms & Conditions' };
export default function Page() {
  return (
    <>
      <HeroSlot size="sm" title="Terms & Conditions" />
      <div className="container-x max-w-3xl py-8">
        <Breadcrumbs items={[['Home', '/'], ['Terms & Conditions']]} />
        <div className="prose-tc mt-8 rounded-2xl border border-dashed border-brand-300 bg-brand-50/40 p-6">
          <p><strong>Draft placeholder.</strong> Travel Bellz’s Terms & Conditions should be drafted or approved by its legal advisor and aligned with Thomas Cook India’s franchise requirements before launch.</p>
          <p>Booking terms, cancellation and refund policies for holiday packages follow Thomas Cook (India) Limited’s published terms for each product, which are shared with every quote.</p>
        </div>
      </div>
    </>
  );
}
