import CustomPackageForm from '@/components/admin/CustomPackageForm';
import { PageHeader, Notice } from '@/components/admin/ui';
import { requireUser } from '@/lib/auth';
import { basePackages, getDetail } from '@/lib/data';

export const metadata = { title: 'New package' };
export default async function NewCustom({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  await requireUser('packages');
  const sp = await searchParams;
  const src = sp.from ? basePackages().find((p) => p.id === sp.from) : undefined;
  return (
    <>
      <PageHeader title={src ? `New package based on “${src.name}”` : 'New package'} sub={src ? 'Thomas Cook details are copied in — change anything, then publish under Travel Bellz.' : 'Build a Travel Bellz package. Save as draft until it’s ready.'} back={['Our own packages', '/admin/custom-packages']} />
      <Notice sp={sp} />
      <CustomPackageForm p={src ? { ...src, id: '', badge: '', offer: '' } : undefined} detail={src ? getDetail(src.id) : null} />
    </>
  );
}
