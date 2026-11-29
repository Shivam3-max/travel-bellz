import type { Metadata } from 'next';
import RegionHub from '../RegionHub';
import type { Query } from '@/lib/data';
export const metadata: Metadata = { title: 'International Holiday Packages', description: 'Thomas Cook international tour packages — Dubai, Bali, Europe, Singapore, Thailand and more, with visa and forex by Travel Bellz.' };
export default async function Page({ searchParams }: { searchParams: Promise<Query> }) { return <RegionHub scope="international" q={await searchParams} />; }
