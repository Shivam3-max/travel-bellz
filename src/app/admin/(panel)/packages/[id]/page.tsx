import Link from 'next/link';
import { notFound } from 'next/navigation';
import Icon from '@/components/Icon';
import { PageHeader, Card, Field, Notice, Badge, inputCls, btnGhost } from '@/components/admin/ui';
import { Submit, ConfirmSubmit } from '@/components/admin/client';
import DetailEditor from '@/components/admin/DetailEditor';
import { requireUser } from '@/lib/auth';
import { get } from '@/lib/db';
import { basePackages, getDetail } from '@/lib/data';
import { savePackageOverride, resetPackageOverride, savePackageDetail } from '@/lib/admin/catalog';
import { htmlToText } from '@/lib/admin/text';
import { inr, nd, CLASS_LABEL } from '@/lib/format';

export const metadata = { title: 'Edit package' };

export default async function EditPackage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string>> }) {
  await requireUser('packages');
  const { id } = await params;
  const sp = await searchParams;
  const p = basePackages().find((x) => x.id === id);
  if (!p) notFound();
  const o = get<{ hidden: number; featured: number; price: number | null; strike: number | null; badge: string | null; offer: string | null; note: string | null }>('SELECT * FROM package_overrides WHERE id=?', id);
  const det = getDetail(id);
  const first = Object.keys(det?.includes || {})[0];
  const days = (det?.itinerary || []).map((d) => ({ title: d.title, city: d.city, text: htmlToText(d.html), meals: d.meals, stay: htmlToText(d.stay) }));
  const fromStaff = !!get('SELECT id FROM package_details WHERE id=?', id);

  return (
    <>
      <PageHeader title={p.name} sub={`${p.id} · ${nd(p.nights)} · ${p.scope === 'india' ? 'India' : 'International'} · ${p.tourType === 'group' ? 'Group tour' : 'Customised'}`} back={['All packages', '/admin/packages']}>
        <a href={`/packages/${p.slug}`} target="_blank" className={btnGhost}><Icon name="globe" size={15} /> View on site</a>
        <Link href={`/admin/custom-packages/new?from=${p.id}`} className={btnGhost}><Icon name="sparkle" size={15} /> Copy as our own package</Link>
      </PageHeader>
      <Notice sp={sp} />
      <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <div className="space-y-6">
          <Card title="Display on the website" sub="Leave a field blank to use Thomas Cook’s value">
            <form action={savePackageOverride} className="space-y-4">
              <input type="hidden" name="id" value={p.id} />
              <div className="grid grid-cols-2 gap-3">
                <Field label="Starting price (₹)" hint={`Thomas Cook: ${inr(p.price)}`}><input name="price" inputMode="numeric" defaultValue={o?.price ?? ''} className={inputCls} /></Field>
                <Field label="Strike-through price (₹)" hint={`Thomas Cook: ${p.strike ? inr(p.strike) : '—'}`}><input name="strike" inputMode="numeric" defaultValue={o?.strike ?? ''} className={inputCls} /></Field>
              </div>
              <Field label="Badge" hint={`Thomas Cook: ${p.badge || '—'} · e.g. Bestseller, Diwali Special`}><input name="badge" defaultValue={o?.badge ?? ''} maxLength={40} className={inputCls} /></Field>
              <Field label="Offer line" hint={`Thomas Cook: ${p.offer || '—'}`}><input name="offer" defaultValue={o?.offer ?? ''} maxLength={200} className={inputCls} /></Field>
              <Field label="Internal note (not shown on site)"><textarea name="note" rows={2} defaultValue={o?.note ?? ''} className={inputCls} /></Field>
              <div className="flex flex-wrap gap-5 text-sm">
                <label className="flex items-center gap-2"><input type="checkbox" name="featured" defaultChecked={!!o?.featured} className="h-4 w-4 accent-[#2b3a63]" /> Feature on home page</label>
                <label className="flex items-center gap-2"><input type="checkbox" name="hidden" defaultChecked={!!o?.hidden} className="h-4 w-4 accent-[#2b3a63]" /> Hide from website</label>
              </div>
              <Submit />
            </form>
            {o && <form action={resetPackageOverride} className="mt-3 border-t border-slate-100 pt-3"><input type="hidden" name="id" value={p.id} /><ConfirmSubmit message="Remove all our changes and use Thomas Cook’s values again?" className="text-xs font-semibold text-slate-500 hover:text-red-600">Reset to Thomas Cook values</ConfirmSubmit></form>}
          </Card>
          <Card title="Thomas Cook data" sub="Read-only, from the catalogue">
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between gap-4"><dt className="text-slate-500">Route</dt><dd className="text-right">{p.cities.map((c) => `${c.nights}N ${c.name}`).join(' → ')}</dd></div>
              {Object.entries(p.classes).map(([k, c]) => <div key={k} className="flex justify-between"><dt className="text-slate-500">{CLASS_LABEL[k]}</dt><dd>{inr(c!.price)}</dd></div>)}
              <div className="flex justify-between"><dt className="text-slate-500">Rating</dt><dd>{p.rating || '—'} ({p.reviews.toLocaleString('en-IN')})</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-slate-500">Themes</dt><dd className="text-right">{p.themes.join(', ') || '—'}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-slate-500">Months</dt><dd className="text-right">{p.months.join(', ') || '—'}</dd></div>
            </dl>
          </Card>
        </div>
        <Card title="Itinerary & inclusions" sub={p.hasItinerary && !fromStaff ? 'Day-wise itinerary from Thomas Cook. Saving here replaces it with your version.' : fromStaff ? 'Edited by your team' : 'Thomas Cook’s day-wise itinerary wasn’t available — add it here from the Thomas Cook brochure/PDF.'}
          action={fromStaff ? <Badge tone="green">Our version</Badge> : p.hasItinerary ? <Badge tone="blue">From Thomas Cook</Badge> : <Badge tone="amber">Missing</Badge>}>
          <form action={savePackageDetail} className="space-y-5" id="itinerary">
            <input type="hidden" name="id" value={p.id} />
            <DetailEditor initial={days} />
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Inclusions" hint="One per line"><textarea name="includes" rows={7} defaultValue={(det?.includes?.[first] || []).join('\n')} className={inputCls} /></Field>
              <Field label="Exclusions" hint="One per line"><textarea name="excludes" rows={7} defaultValue={(det?.excludes?.[first] || []).join('\n')} className={inputCls} /></Field>
            </div>
            <Field label="Hotels" hint="One per line: Hotel name | City | Stars"><textarea name="hotels" rows={4} defaultValue={(Object.values(det?.hotels || {})[0] || []).map((h) => [h.name, h.city, h.stars].filter(Boolean).join(' | ')).join('\n')} className={inputCls} /></Field>
            <Field label="Things to note" hint="One per line"><textarea name="notes" rows={4} defaultValue={(det?.thingsToNote || []).join('\n')} className={inputCls} /></Field>
            <Submit>Save itinerary</Submit>
          </form>
        </Card>
      </div>
    </>
  );
}
