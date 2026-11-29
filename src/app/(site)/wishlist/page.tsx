import type { Metadata } from 'next';
import SavedList from './SavedList';
import { HeroSlot } from '@/components/ui';
export const metadata: Metadata = { title: 'Your Wishlist' };
export default function Wishlist() {
  return (<><HeroSlot size="sm" eyebrow="Saved" title="Your wishlist" sub="Holidays you’ve saved on this device. Share them with family, or ask us to quote them together." /><div className="container-x py-10"><SavedList mode="wish" /></div></>);
}
