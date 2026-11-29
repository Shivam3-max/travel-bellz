import type { Metadata } from 'next';
import Landing from '@/components/Landing';
import { getPackages, type Query } from '@/lib/data';
import { themeByKey } from '@/data/themes';

export const metadata: Metadata = { title: 'Honeymoon Packages — India & International', description: 'Honeymoon packages to Kashmir, Kerala, Andaman, Maldives, Bali, Switzerland and more — Thomas Cook holidays planned by Travel Bellz, Panchkula.' };
export default async function Honeymoon({ searchParams }: { searchParams: Promise<Query> }) {
  const t = themeByKey('honeymoon')!;
  const base = getPackages().filter((p) => p.themes.includes('honeymoon'));
  return <Landing slot="honeymoon" eyebrow="Honeymoon" title="Honeymoons, planned around the two of you" sub="India or abroad, beach or mountains — private, romantic and stress-free." intro={t.intro} points={t.points} image="honeymoon" base={base} q={await searchParams} path="/honeymoon" crumb="Honeymoon" hide={['theme']} split />;
}
