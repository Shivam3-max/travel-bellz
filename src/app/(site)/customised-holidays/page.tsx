import type { Metadata } from 'next';
import Landing from '@/components/Landing';
import { getPackages, type Query } from '@/lib/data';

export const metadata: Metadata = { title: 'Customised Holidays — Private & Flexible', description: 'Private Thomas Cook holidays on your dates with your choice of Standard, Value or Premium hotels. Fully customisable by Travel Bellz.' };
export default async function Customised({ searchParams }: { searchParams: Promise<Query> }) {
  const base = getPackages().filter((p) => p.tourType === 'customised');
  return <Landing slot="customised" eyebrow="Customised holidays" title="Private holidays on your dates" sub="Choose your hotel class, add nights, swap cities — it’s your trip." intro="Customised (FIT) holidays are private itineraries that start on any date you like. Each one comes in up to three hotel classes — Standard, Value and Premium — and can be changed further: add a night, switch hotels, add a city or an experience. Want something entirely different? Our tailor-made planner builds it from scratch." points={['Start any day, travel at your pace', 'Standard, Value & Premium hotel classes', 'Private transfers on most itineraries', 'Add-ons: extra nights, cities, experiences', 'Visa, forex & insurance bundled', 'Air tickets arranged on request']} image="customised" base={base} q={await searchParams} path="/customised-holidays" crumb="Customised Holidays" hide={['type']} split />;
}
