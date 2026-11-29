import type { Metadata } from 'next';
import SavedList from '../wishlist/SavedList';
import { HeroSlot } from '@/components/ui';
export const metadata: Metadata = { title: 'Compare Packages' };
export default function Compare() {
  return (<><HeroSlot size="sm" eyebrow="Compare" title="Compare holidays side by side" sub="Price, duration, route and inclusions — up to three packages at once." /><div className="container-x py-10"><SavedList mode="compare" /></div></>);
}
