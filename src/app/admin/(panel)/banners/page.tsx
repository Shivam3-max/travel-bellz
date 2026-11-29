import Link from 'next/link';
import Icon from '@/components/Icon';
import Img from '@/components/Img';
import { PageHeader, Badge, Notice, btnPrimary } from '@/components/admin/ui';
import { ConfirmSubmit } from '@/components/admin/client';
import { requireUser } from '@/lib/auth';
import { all } from '@/lib/db';
import { BANNER_SLOTS, type Banner } from '@/lib/content';
import { deleteBanner, toggleBanner } from '@/lib/admin/catalog';

export const metadata = { title: 'Hero banners' };
export default async function Banners({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  await requireUser('banners');
  const sp = await searchParams;
  const banners = all<Banner>('SELECT * FROM banners ORDER BY slot, sort, id');
  return (
    <>
      <PageHeader title="Hero banners" sub="Every page has an empty banner slot until you add artwork here. The home page rotates through all its active banners.">
        <Link href="/admin/banners/new" className={btnPrimary}><Icon name="camera" size={15} /> Add banner</Link>
      </PageHeader>
      <Notice sp={sp} />
      <div className="space-y-3">
        {BANNER_SLOTS.map((s) => {
          const list = banners.filter((b) => b.slot === s.slot);
          return (
            <div key={s.slot} className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between">
                <div><p className="font-semibold text-slate-900">{s.label}</p><p className="text-xs text-slate-500">{list.length ? `${list.filter((b) => b.active).length} active of ${list.length}` : 'Empty — the page shows the blank banner slot'}</p></div>
                <Link href={`/admin/banners/new?slot=${s.slot}`} className="text-xs font-semibold text-blue-700">+ Add</Link>
              </div>
              {list.length > 0 && (
                <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {list.map((b) => (
                    <div key={b.id} className="overflow-hidden rounded-xl border border-slate-200">
                      <Link href={`/admin/banners/${b.id}`} className="relative block aspect-[1920/720]"><Img src={b.image} alt={b.title || 'Banner'} /><span className="absolute left-2 top-2"><Badge tone={b.active ? 'green' : 'slate'}>{b.active ? 'Active' : 'Off'}</Badge></span></Link>
                      <div className="flex items-center justify-between gap-2 p-2.5 text-xs">
                        <span className="truncate text-slate-600">{b.title || 'No headline'}{b.ends_at ? ` · until ${b.ends_at}` : ''}</span>
                        <span className="flex shrink-0 gap-1">
                          <form action={toggleBanner}><input type="hidden" name="id" value={b.id} /><button className="rounded-md border border-slate-200 px-2 py-1 font-semibold hover:bg-slate-50">{b.active ? 'Turn off' : 'Turn on'}</button></form>
                          <form action={deleteBanner}><input type="hidden" name="id" value={b.id} /><ConfirmSubmit message="Delete this banner?" className="rounded-md border border-red-200 px-2 py-1 font-semibold text-red-600 hover:bg-red-50">Delete</ConfirmSubmit></form>
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}
