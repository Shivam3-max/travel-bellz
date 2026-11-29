import Link from 'next/link';
import Icon from '@/components/Icon';
import { PageHeader, Badge, Notice, Empty, Pager, inputCls, btnPrimary, qs } from '@/components/admin/ui';
import { requireUser } from '@/lib/auth';
import { all } from '@/lib/db';
import { basePackages } from '@/lib/data';
import { togglePackage } from '@/lib/admin/catalog';
import { inr, nd } from '@/lib/format';

export const metadata = { title: 'Thomas Cook packages' };
type SP = { q?: string; scope?: string; type?: string; show?: string; page?: string; saved?: string; error?: string };

export default async function Packages({ searchParams }: { searchParams: Promise<SP> }) {
  await requireUser('packages');
  const sp = await searchParams;
  const ov = new Map(all<{ id: string; hidden: number; featured: number; price: number | null; badge: string | null; offer: string | null }>('SELECT * FROM package_overrides').map((o) => [o.id, o]));
  const extra = new Set(all<{ id: string }>('SELECT id FROM package_details').map((r) => r.id));
  const q = (sp.q || '').toLowerCase();
  let list = basePackages().filter((p) =>
    (!q || [p.name, p.id, p.state, p.country, ...p.cities.map((c) => c.name)].join(' ').toLowerCase().includes(q)) &&
    (!sp.scope || p.scope === sp.scope) && (!sp.type || p.tourType === sp.type));
  if (sp.show === 'hidden') list = list.filter((p) => ov.get(p.id)?.hidden);
  if (sp.show === 'featured') list = list.filter((p) => ov.get(p.id)?.featured);
  if (sp.show === 'edited') list = list.filter((p) => ov.has(p.id) || extra.has(p.id));
  if (sp.show === 'no-itinerary') list = list.filter((p) => !p.hasItinerary && !extra.has(p.id));
  const per = 30; const page = Math.max(1, Number(sp.page || 1)); const pages = Math.max(1, Math.ceil(list.length / per));
  const rows = list.slice((page - 1) * per, page * per);
  const back = `/admin/packages${qs(sp, { page: sp.page })}`;

  return (
    <>
      <PageHeader title="Thomas Cook packages" sub={`${basePackages().length} packages from the Thomas Cook catalogue. Hide, feature, re-price or add itineraries — the original data is never overwritten.`}>
        <Link href="/admin/custom-packages/new" className={btnPrimary}><Icon name="sparkle" size={15} /> Create our own package</Link>
      </PageHeader>
      <Notice sp={sp} />
      <form className="mb-4 grid gap-2 rounded-2xl border border-slate-200 bg-white p-3 md:grid-cols-[2fr_1fr_1fr_1fr_auto]">
        <input name="q" defaultValue={sp.q} placeholder="Search name, code, city…" className={inputCls} aria-label="Search" />
        <select name="scope" defaultValue={sp.scope || ''} className={inputCls} aria-label="Scope"><option value="">India & international</option><option value="india">India</option><option value="international">International</option></select>
        <select name="type" defaultValue={sp.type || ''} className={inputCls} aria-label="Tour type"><option value="">All tour types</option><option value="group">Group tours</option><option value="customised">Customised</option></select>
        <select name="show" defaultValue={sp.show || ''} className={inputCls} aria-label="Show"><option value="">All packages</option><option value="featured">Featured</option><option value="hidden">Hidden from site</option><option value="edited">Edited by us</option><option value="no-itinerary">Missing itinerary</option></select>
        <button className={btnPrimary}>Filter</button>
      </form>
      <p className="mb-3 text-xs text-slate-500">{list.length} matching</p>
      {rows.length === 0 ? <Empty title="No packages match" /> : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full min-w-[900px] text-sm">
            <thead className="border-b border-slate-100 text-left text-[11px] uppercase tracking-wider text-slate-400"><tr><th className="px-4 py-3">Package</th><th className="px-4 py-3">Type</th><th className="px-4 py-3">Price</th><th className="px-4 py-3">Itinerary</th><th className="px-4 py-3">On site</th><th className="px-4 py-3 text-right">Actions</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((p) => {
                const o = ov.get(p.id);
                return (
                  <tr key={p.id} className={o?.hidden ? 'bg-slate-50 text-slate-400' : ''}>
                    <td className="max-w-[360px] px-4 py-3"><Link href={`/admin/packages/${p.id}`} className="font-semibold text-slate-900 hover:text-blue-700">{p.name}</Link><div className="truncate text-xs text-slate-500">{p.id} · {nd(p.nights)} · {p.cities.map((c) => c.name).filter((v, i, a) => a.indexOf(v) === i).join(', ')}</div></td>
                    <td className="px-4 py-3 text-xs"><div>{p.scope === 'india' ? 'India' : 'International'}</div><div className="text-slate-500">{p.tourType === 'group' ? 'Group' : 'Customised'}</div></td>
                    <td className="px-4 py-3 text-xs"><div className="font-semibold text-slate-900">{inr(o?.price ?? p.price)}</div>{o?.price != null && <div className="text-amber-700">overridden</div>}</td>
                    <td className="px-4 py-3 text-xs">{p.hasItinerary || extra.has(p.id) ? <Badge tone="green">{extra.has(p.id) ? 'Added by us' : 'Day-wise'}</Badge> : <Badge>Summary only</Badge>}</td>
                    <td className="px-4 py-3 text-xs"><div className="flex flex-wrap gap-1">{o?.hidden ? <Badge tone="rose">Hidden</Badge> : <Badge tone="blue">Live</Badge>}{o?.featured ? <Badge tone="amber">Featured</Badge> : null}{o?.badge ? <Badge tone="violet">{o.badge}</Badge> : null}</div></td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1.5">
                        <form action={togglePackage}><input type="hidden" name="id" value={p.id} /><input type="hidden" name="field" value="featured" /><input type="hidden" name="back" value={back} /><button title={o?.featured ? 'Unfeature' : 'Feature on home page'} className={`rounded-lg border px-2 py-1.5 ${o?.featured ? 'border-amber-300 bg-amber-50 text-amber-700' : 'border-slate-200 text-slate-400 hover:text-amber-600'}`}><Icon name="star" size={14} /></button></form>
                        <form action={togglePackage}><input type="hidden" name="id" value={p.id} /><input type="hidden" name="field" value="hidden" /><input type="hidden" name="back" value={back} /><button className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50">{o?.hidden ? 'Show' : 'Hide'}</button></form>
                        <Link href={`/admin/packages/${p.id}`} className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50">Edit</Link>
                        <a href={`/packages/${p.slug}`} target="_blank" className="rounded-lg border border-slate-200 px-2 py-1.5 text-slate-500 hover:bg-slate-50" title="View on site"><Icon name="globe" size={14} /></a>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <Pager page={page} pages={pages} base={`/admin/packages${qs(sp, {})}`} />
    </>
  );
}
