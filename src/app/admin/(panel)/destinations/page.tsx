import Link from 'next/link';
import Img from '@/components/Img';
import { PageHeader, Badge, Notice, Pager, inputCls, btnPrimary, qs } from '@/components/admin/ui';
import { requireUser } from '@/lib/auth';
import { getDestinations, isListed } from '@/lib/data';
import { inr } from '@/lib/format';

export const metadata = { title: 'Destinations' };
type SP = { q?: string; kind?: string; scope?: string; photo?: string; page?: string; saved?: string };
export default async function Destinations({ searchParams }: { searchParams: Promise<SP> }) {
  await requireUser('destinations');
  const sp = await searchParams;
  const q = (sp.q || '').toLowerCase();
  const list = getDestinations().filter((d) => isListed(d) && (!q || d.name.toLowerCase().includes(q)) && (!sp.kind || d.kind === sp.kind) && (!sp.scope || d.scope === sp.scope) && (!sp.photo || (sp.photo === 'no' ? !d.image : !!d.image)));
  const per = 48; const page = Math.max(1, Number(sp.page || 1)); const pages = Math.max(1, Math.ceil(list.length / per));
  return (
    <>
      <PageHeader title="Destinations" sub="Swap photos, write intros and pin destinations to the top of menus and home page." />
      <Notice sp={sp} />
      <form className="mb-4 grid gap-2 rounded-2xl border border-slate-200 bg-white p-3 md:grid-cols-[2fr_1fr_1fr_1fr_auto]">
        <input name="q" defaultValue={sp.q} placeholder="Search destinations…" className={inputCls} aria-label="Search" />
        <select name="scope" defaultValue={sp.scope || ''} className={inputCls} aria-label="Scope"><option value="">India & international</option><option value="india">India</option><option value="international">International</option></select>
        <select name="kind" defaultValue={sp.kind || ''} className={inputCls} aria-label="Kind"><option value="">All kinds</option><option value="region">Regions</option><option value="country">Countries</option><option value="state">States</option><option value="city">Cities</option></select>
        <select name="photo" defaultValue={sp.photo || ''} className={inputCls} aria-label="Photo"><option value="">With or without photo</option><option value="no">Missing photo</option><option value="yes">Has photo</option></select>
        <button className={btnPrimary}>Filter</button>
      </form>
      <p className="mb-3 text-xs text-slate-500">{list.length} destinations</p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
        {list.slice((page - 1) * per, page * per).map((d) => (
          <Link key={d.slug} href={`/admin/destinations/${d.slug}`} className="overflow-hidden rounded-xl border border-slate-200 bg-white hover:border-slate-300">
            <div className="relative aspect-[4/3]"><Img src={d.image} alt={d.name} label={d.name} />{d.featured && <span className="absolute left-2 top-2"><Badge tone="amber">Pinned</Badge></span>}</div>
            <div className="p-2.5"><p className="truncate text-sm font-semibold">{d.name}</p><p className="text-[11px] text-slate-500">{d.kind} · {d.count} pkgs · {d.minPrice ? inr(d.minPrice) : '—'}</p></div>
          </Link>
        ))}
      </div>
      <Pager page={page} pages={pages} base={`/admin/destinations${qs(sp, {})}`} />
    </>
  );
}
