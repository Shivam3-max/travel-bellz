import { notFound } from 'next/navigation';
import BannerForm from '@/components/admin/BannerForm';
import { PageHeader, Notice } from '@/components/admin/ui';
import { requireUser } from '@/lib/auth';
import { get } from '@/lib/db';
import type { Banner } from '@/lib/content';
export const metadata = { title: 'Edit banner' };
export default async function EditBanner({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string>> }) {
  await requireUser('banners');
  const b = get<Banner>('SELECT * FROM banners WHERE id=?', Number((await params).id));
  if (!b) notFound();
  return (<><PageHeader title="Edit banner" back={['Hero banners', '/admin/banners']} /><Notice sp={await searchParams} /><BannerForm b={b} /></>);
}
