import Link from 'next/link';
import Icon from '@/components/Icon';
import Img from '@/components/Img';
import { PageHeader, Badge, Notice, btnPrimary } from '@/components/admin/ui';
import { requireUser } from '@/lib/auth';
import { getVisas } from '@/lib/content';

export const metadata = { title: 'Visa countries' };
export default async function VisaAdmin({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  await requireUser('visa');
  const sp = await searchParams;
  const visas = getVisas(true);
  return (
    <>
      <PageHeader title="Visa countries" sub="What appears on /visa — visa type, processing time, notes and document checklist per country.">
        <Link href="/admin/visa/new" className={btnPrimary}><Icon name="passport" size={15} /> Add country</Link>
      </PageHeader>
      <Notice sp={sp} />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {visas.map((v) => (
          <Link key={v.slug} href={`/admin/visa/${v.slug}`} className={`flex gap-3 rounded-2xl border border-slate-200 bg-white p-3 hover:border-slate-300 ${v.active ? '' : 'opacity-60'}`}>
            <div className="h-16 w-20 shrink-0 overflow-hidden rounded-lg"><Img src={v.image} alt={v.name} /></div>
            <div className="min-w-0"><p className="truncate font-semibold">{v.name}</p><p className="truncate text-xs text-slate-500">{v.mode}</p><div className="mt-1 flex gap-1">{!v.active && <Badge>Hidden</Badge>}{v.popular && <Badge tone="amber">Popular</Badge>}</div></div>
          </Link>
        ))}
      </div>
    </>
  );
}
