import type { Metadata } from 'next';
import Landing from '@/components/Landing';
import { getPackages, type Query } from '@/lib/data';

export const metadata: Metadata = { title: 'Group Tours with Tour Manager', description: 'Thomas Cook group tours — fixed departures, tour manager, Indian meals and all-inclusive itineraries across India and the world.' };
export default async function GroupTours({ searchParams }: { searchParams: Promise<Query> }) {
  const base = getPackages().filter((p) => p.tourType === 'group');
  return <Landing slot="group-tours" eyebrow="Group tours" title="Group tours — travel together, worry less" sub="Fixed departures with a tour manager, Indian meals and everything arranged." intro="Thomas Cook group tours are the easiest way to see a new country: a tour manager travels with you, meals and sightseeing are pre-arranged, and you travel with like-minded Indian families. Ideal for first-time international travellers, families with elders and anyone who prefers zero planning." points={['Tour manager from India on most tours', 'Indian / Jain meals on many departures', 'Visa assistance through our visa desk', 'Fixed dates — pick the departure that suits you', 'Sightseeing entry tickets included', 'Departures from major Indian cities']} image="group-tour" base={base} q={await searchParams} path="/group-tours" crumb="Group Tours" hide={['type']} split />;
}
