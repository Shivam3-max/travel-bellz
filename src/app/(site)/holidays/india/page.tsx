import type { Metadata } from 'next';
import RegionHub from '../RegionHub';
import type { Query } from '@/lib/data';
export const metadata: Metadata = { title: 'India Holiday Packages', description: 'Thomas Cook India tour packages — Kashmir, Kerala, Rajasthan, Himachal, North-East and more, booked through Travel Bellz, Panchkula.' };
export default async function Page({ searchParams }: { searchParams: Promise<Query> }) { return <RegionHub scope="india" q={await searchParams} />; }
