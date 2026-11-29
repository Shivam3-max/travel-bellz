import { notFound } from 'next/navigation';
import Icon from '@/components/Icon';
import CustomPackageForm from '@/components/admin/CustomPackageForm';
import { PageHeader, Notice, Badge, btnGhost } from '@/components/admin/ui';
import { ConfirmSubmit } from '@/components/admin/client';
import { requireUser } from '@/lib/auth';
import { get } from '@/lib/db';
import { deleteCustomPackage } from '@/lib/admin/catalog';
import type { Pkg, PkgDetail } from '@/lib/types';

export const metadata = { title: 'Edit package' };
export default async function EditCustom({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string>> }) {
  await requireUser('packages');
  const { id } = await params;
  const sp = await searchParams;
  const row = get<{ data: string; status: string }>('SELECT data, status FROM custom_packages WHERE id=?', id);
  if (!row) notFound();
  const p = JSON.parse(row.data) as Pkg & { detail?: PkgDetail };
  return (
    <>
      <PageHeader title={p.name} sub={`${id} · ${row.status === 'published' ? 'live on the website' : 'draft'}`} back={['Our own packages', '/admin/custom-packages']}>
        <Badge tone={row.status === 'published' ? 'green' : 'slate'}>{row.status === 'published' ? 'Live' : 'Draft'}</Badge>
        {row.status === 'published' && <a href={`/packages/${p.slug}`} target="_blank" className={btnGhost}><Icon name="globe" size={15} /> View on site</a>}
        <form action={deleteCustomPackage}><input type="hidden" name="id" value={id} /><ConfirmSubmit message="Delete this package permanently?">Delete</ConfirmSubmit></form>
      </PageHeader>
      <Notice sp={sp} />
      <CustomPackageForm p={p} detail={p.detail ? ({ ...p.detail, id } as PkgDetail) : null} status={row.status} />
    </>
  );
}
