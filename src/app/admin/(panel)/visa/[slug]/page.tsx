import { notFound } from 'next/navigation';
import Icon from '@/components/Icon';
import Img from '@/components/Img';
import { PageHeader, Card, Field, Notice, inputCls, btnGhost } from '@/components/admin/ui';
import { Submit, ConfirmSubmit } from '@/components/admin/client';
import { requireUser } from '@/lib/auth';
import { get } from '@/lib/db';
import { saveVisa, deleteVisa } from '@/lib/admin/content-actions';
import type { Visa } from '@/data/visa';

export const metadata = { title: 'Edit visa' };
const REGIONS = ['Middle East', 'Europe', 'Americas', 'Australia & Pacific', 'South East Asia', 'East Asia', 'Africa', 'Indian Ocean & Neighbours', 'Central Asia & Caucasus', 'More'];

export default async function EditVisa({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string>> }) {
  await requireUser('visa');
  const { slug } = await params;
  const sp = await searchParams;
  const isNew = slug === 'new';
  const row = isNew ? null : get<{ data: string; active: number; sort: number }>('SELECT data, active, sort FROM visas WHERE slug=?', slug);
  if (!isNew && !row) notFound();
  const v = (row ? JSON.parse(row.data) : {}) as Partial<Visa> & { fee?: string };
  return (
    <>
      <PageHeader title={isNew ? 'Add visa country' : `${v.name} visa`} back={['Visa countries', '/admin/visa']}>
        {!isNew && <a href={`/visa/${slug}`} target="_blank" className={btnGhost}><Icon name="globe" size={15} /> View on site</a>}
        {!isNew && <form action={deleteVisa}><input type="hidden" name="slug" value={slug} /><ConfirmSubmit message="Delete this visa page?">Delete</ConfirmSubmit></form>}
      </PageHeader>
      <Notice sp={sp} />
      <form action={saveVisa} className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <input type="hidden" name="original" value={isNew ? '' : slug} />
        <input type="hidden" name="image" value={v.image || ''} />
        <Card title="Visa details">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Country / visa name *"><input name="name" required defaultValue={v.name} className={inputCls} /></Field>
            <Field label="Region"><select name="region" defaultValue={v.region || 'More'} className={inputCls}>{REGIONS.map((r) => <option key={r}>{r}</option>)}</select></Field>
            <Field label="Visa type / how it’s issued" hint="e.g. e-Visa, Sticker visa · biometrics"><input name="mode" defaultValue={v.mode} className={inputCls} /></Field>
            <Field label="Typical processing time"><input name="processing" defaultValue={v.processing} className={inputCls} /></Field>
            <Field label="Our service fee (optional)" hint="Shown only if filled, e.g. ₹2,500 + govt. fee"><input name="fee" defaultValue={v.fee || ''} className={inputCls} /></Field>
            <Field label="Display order"><input name="sort" type="number" defaultValue={row?.sort ?? 0} className={inputCls} /></Field>
            <Field label="Good to know" hint="One point per line" className="sm:col-span-2"><textarea name="notes" rows={5} defaultValue={(v.notes || []).join('\n')} className={inputCls} /></Field>
            <Field label="Country-specific documents" hint="One per line — the common checklist is added automatically" className="sm:col-span-2"><textarea name="extraDocs" rows={5} defaultValue={(v.extraDocs || []).join('\n')} className={inputCls} /></Field>
          </div>
        </Card>
        <Card title="Photo & visibility">
          <div className="mb-3 aspect-[16/9] overflow-hidden rounded-xl"><Img src={v.image} alt={v.name || 'Visa'} label="No photo" /></div>
          <Field label="Upload photo"><input type="file" name="imageFile" accept="image/*" className="block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-sm file:font-semibold" /></Field>
          <div className="mt-4 space-y-2 text-sm">
            <label className="flex items-center gap-2"><input type="checkbox" name="active" defaultChecked={isNew || !!row?.active} className="h-4 w-4 accent-[#2b3a63]" /> Show on website</label>
            <label className="flex items-center gap-2"><input type="checkbox" name="popular" defaultChecked={!!v.popular} className="h-4 w-4 accent-[#2b3a63]" /> Popular (shown on home page)</label>
          </div>
          <div className="mt-5"><Submit /></div>
        </Card>
      </form>
    </>
  );
}
