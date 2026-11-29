import Img from '@/components/Img';
import { PageHeader, Card, Field, Notice, Badge, Empty, inputCls } from '@/components/admin/ui';
import { Submit, ConfirmSubmit } from '@/components/admin/client';
import { requireUser } from '@/lib/auth';
import { all } from '@/lib/db';
import { saveTestimonial, deleteTestimonial } from '@/lib/admin/content-actions';
import type { Testimonial } from '@/lib/content';

export const metadata = { title: 'Testimonials' };
function TForm({ t }: { t?: Testimonial }) {
  return (
    <form action={saveTestimonial} className="grid gap-3 sm:grid-cols-2">
      <input type="hidden" name="id" value={t?.id || ''} />
      <input type="hidden" name="photo" value={t?.photo || ''} />
      <Field label="Traveller name *"><input name="name" required defaultValue={t?.name} className={inputCls} /></Field>
      <Field label="City"><input name="location" defaultValue={t?.location} placeholder="Panchkula" className={inputCls} /></Field>
      <Field label="Trip"><input name="trip" defaultValue={t?.trip} placeholder="Kashmir honeymoon, Oct 2026" className={inputCls} /></Field>
      <Field label="Rating"><select name="rating" defaultValue={t?.rating || 5} className={inputCls}>{[5, 4, 3, 2, 1].map((r) => <option key={r} value={r}>{'★'.repeat(r)}</option>)}</select></Field>
      <Field label="Review *" className="sm:col-span-2"><textarea name="text" required rows={3} defaultValue={t?.text} className={inputCls} /></Field>
      <Field label="Photo (optional)"><input type="file" name="photoFile" accept="image/*" className="block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-sm file:font-semibold" /></Field>
      <div className="flex items-end gap-4 text-sm">
        <label className="flex items-center gap-2"><input type="checkbox" name="active" defaultChecked={t ? !!t.active : true} className="h-4 w-4 accent-[#2b3a63]" /> Show</label>
        <label className="flex items-center gap-2"><input type="checkbox" name="featured" defaultChecked={!!t?.featured} className="h-4 w-4 accent-[#2b3a63]" /> Home page</label>
      </div>
      <div className="sm:col-span-2"><Submit>{t ? 'Save' : 'Add testimonial'}</Submit></div>
    </form>
  );
}
export default async function Testimonials({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  await requireUser('testimonials');
  const sp = await searchParams;
  const list = all<Testimonial>('SELECT * FROM testimonials ORDER BY id DESC');
  return (
    <>
      <PageHeader title="Testimonials" sub="Real reviews from your travellers. Featured ones appear on the home page; all active ones on the About page." />
      <Notice sp={sp} />
      <div className="grid gap-6 xl:grid-cols-[1fr_1.2fr]">
        <Card title="Add a testimonial"><TForm /></Card>
        <div className="space-y-3">
          {list.length === 0 && <Empty title="No testimonials yet" sub="Only add genuine reviews with the traveller’s permission." />}
          {list.map((t) => (
            <details key={t.id} className="rounded-2xl border border-slate-200 bg-white">
              <summary className="flex cursor-pointer items-center gap-3 p-4">
                <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full">{t.photo ? <Img src={t.photo} alt={t.name} /> : <span className="grid h-full w-full place-items-center bg-slate-100 text-sm font-bold">{t.name[0]}</span>}</div>
                <div className="min-w-0 flex-1"><p className="font-semibold">{t.name} <span className="text-amber-500">{'★'.repeat(t.rating)}</span></p><p className="truncate text-xs text-slate-500">{t.text}</p></div>
                <div className="flex gap-1">{t.featured ? <Badge tone="amber">Home</Badge> : null}{!t.active ? <Badge>Hidden</Badge> : null}</div>
              </summary>
              <div className="border-t border-slate-100 p-4">
                <TForm t={t} />
                <form action={deleteTestimonial} className="mt-3"><input type="hidden" name="id" value={t.id} /><ConfirmSubmit message="Delete this testimonial?">Delete</ConfirmSubmit></form>
              </div>
            </details>
          ))}
        </div>
      </div>
    </>
  );
}
