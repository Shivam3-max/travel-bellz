import BannerForm from '@/components/admin/BannerForm';
import { PageHeader, Notice } from '@/components/admin/ui';
import { requireUser } from '@/lib/auth';
export const metadata = { title: 'Add banner' };
export default async function NewBanner({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  await requireUser('banners');
  const sp = await searchParams;
  return (<><PageHeader title="Add a hero banner" back={['Hero banners', '/admin/banners']} /><Notice sp={sp} /><BannerForm slot={sp.slot} /></>);
}
