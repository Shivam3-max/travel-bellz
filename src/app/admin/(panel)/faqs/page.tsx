import { PageHeader, Card, Field, Notice, Badge, inputCls } from '@/components/admin/ui';
import { Submit, ConfirmSubmit } from '@/components/admin/client';
import { requireUser } from '@/lib/auth';
import { all } from '@/lib/db';
import { saveFaq, deleteFaq } from '@/lib/admin/content-actions';
import type { Faq } from '@/lib/content';

export const metadata = { title: 'FAQs' };
function FForm({ f, sections }: { f?: Faq; sections: string[] }) {
  return (
    <form action={saveFaq} className="space-y-3">
      <input type="hidden" name="id" value={f?.id || ''} />
      <div className="grid gap-3 sm:grid-cols-[2fr_1fr]">
        <Field label="Section"><input name="section" list="faq-sections" defaultValue={f?.section || sections[0]} className={inputCls} /></Field>
        <Field label="Order"><input name="sort" type="number" defaultValue={f?.sort ?? 0} className={inputCls} /></Field>
      </div>
      <Field label="Question *"><input name="q" required defaultValue={f?.q} className={inputCls} /></Field>
      <Field label="Answer *"><textarea name="a" required rows={3} defaultValue={f?.a} className={inputCls} /></Field>
      {f && <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked={!!f.active} className="h-4 w-4 accent-[#2b3a63]" /> Show on website</label>}
      <Submit>{f ? 'Save' : 'Add FAQ'}</Submit>
    </form>
  );
}
export default async function Faqs({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  await requireUser('faqs');
  const sp = await searchParams;
  const list = all<Faq>('SELECT * FROM faqs ORDER BY section, sort, id');
  const sections = [...new Set(list.map((f) => f.section))];
  return (
    <>
      <PageHeader title="FAQs" sub="Questions shown on /faq, grouped by section." />
      <Notice sp={sp} />
      <datalist id="faq-sections">{sections.map((s) => <option key={s} value={s} />)}</datalist>
      <div className="grid gap-6 xl:grid-cols-[1fr_1.3fr]">
        <Card title="Add a question"><FForm sections={sections.length ? sections : ['General']} /></Card>
        <div className="space-y-5">
          {sections.map((s) => (
            <div key={s}>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">{s}</p>
              <div className="space-y-2">
                {list.filter((f) => f.section === s).map((f) => (
                  <details key={f.id} className="rounded-xl border border-slate-200 bg-white">
                    <summary className="flex cursor-pointer items-center justify-between gap-3 px-4 py-3 text-sm font-medium">{f.q}{!f.active && <Badge>Hidden</Badge>}</summary>
                    <div className="border-t border-slate-100 p-4"><FForm f={f} sections={sections} /><form action={deleteFaq} className="mt-3"><input type="hidden" name="id" value={f.id} /><ConfirmSubmit message="Delete this FAQ?">Delete</ConfirmSubmit></form></div>
                  </details>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
