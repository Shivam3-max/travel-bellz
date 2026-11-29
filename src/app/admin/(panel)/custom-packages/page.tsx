import Link from 'next/link';
import Icon from '@/components/Icon';
import Img from '@/components/Img';
import { PageHeader, Badge, Notice, Empty, fmtDate, btnPrimary } from '@/components/admin/ui';
import { requireUser } from '@/lib/auth';
import { all } from '@/lib/db';
import { inr, nd } from '@/lib/format';
import type { Pkg } from '@/lib/types';

export const metadata = { title: 'Packages' };
export default async function CustomPackages({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  await requireUser('packages');
  const sp = await searchParams;
  const rows = all<{ id: string; data: string; status: string; updated_at: string }>('SELECT id, data, status, updated_at FROM custom_packages ORDER BY updated_at DESC').map((r) => ({ ...r, p: JSON.parse(r.data) as Pkg }));
  return (
    <>
      <PageHeader title="Packages" sub="Every holiday package on the website. Published packages appear on the home page, listings, destination and theme pages, deals and search.">
        <Link href="/admin/custom-packages/new" className={btnPrimary}><Icon name="sparkle" size={15} /> New package</Link>
      </PageHeader>
      <Notice sp={sp} />
      {rows.length === 0 ? (
        <Empty title="No packages yet" sub="Click “Add package” to create your first holiday — it goes live on the website as soon as you publish it.">
          <Link href="/admin/custom-packages/new" className={btnPrimary}>Create the first package</Link>
        </Empty>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {rows.map(({ id, p, status, updated_at }) => (
            <Link key={id} href={`/admin/custom-packages/${id}`} className="overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:border-slate-300 hover:shadow-sm">
              <div className="relative aspect-[16/9]"><Img src={p.image} alt={p.name} label={p.cities?.[0]?.name || p.name} /><span className="absolute left-3 top-3"><Badge tone={status === 'published' ? 'green' : 'slate'}>{status === 'published' ? 'Live' : 'Draft'}</Badge></span></div>
              <div className="p-4">
                <p className="font-semibold text-slate-900">{p.name}</p>
                <p className="mt-0.5 text-xs text-slate-500">{id} · {nd(p.nights)} · {p.tourType === 'group' ? 'Group' : 'Customised'} · {p.scope === 'india' ? 'India' : 'International'}</p>
                <div className="mt-3 flex items-center justify-between text-sm"><b>{inr(p.price)}</b><span className="text-xs text-slate-400">Updated {fmtDate(updated_at, false)}</span></div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
