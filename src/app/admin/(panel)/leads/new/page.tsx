import { PageHeader, Card, Field, Notice, inputCls } from '@/components/admin/ui';
import { Submit } from '@/components/admin/client';
import { requireUser, listUsers } from '@/lib/auth';
import { createLead } from '@/lib/admin/leads';
import { KIND_LABEL, SOURCES } from '@/lib/admin/constants';

export const metadata = { title: 'Add lead' };
export default async function NewLead({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const user = await requireUser('leads');
  const sp = await searchParams;
  const staff = listUsers().filter((u) => u.active);
  return (
    <>
      <PageHeader title="Add a lead" sub="Walk-ins, phone calls, WhatsApp and referrals." back={['All leads', '/admin/leads']} />
      <Notice sp={sp} />
      <Card className="max-w-3xl">
        <form action={createLead} className="grid gap-4 sm:grid-cols-2">
          <Field label="Name *"><input name="name" required className={inputCls} /></Field>
          <Field label="Mobile *"><input name="phone" required inputMode="tel" className={inputCls} /></Field>
          <Field label="Email"><input name="email" type="email" className={inputCls} /></Field>
          <Field label="Enquiry type"><select name="kind" className={inputCls}>{Object.entries(KIND_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Field>
          <Field label="Source"><select name="source" defaultValue="walk-in" className={inputCls}>{SOURCES.map((s) => <option key={s}>{s}</option>)}</select></Field>
          <Field label="Assign to"><select name="assigned_to" defaultValue={user.id} className={inputCls} disabled={user.role === 'agent'}><option value="">Unassigned</option>{staff.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></Field>
          <Field label="Interested in" className="sm:col-span-2"><input name="context" placeholder="e.g. Kashmir honeymoon, Dec, 2 adults" className={inputCls} /></Field>
          <Field label="Estimated value (₹)"><input name="value" inputMode="numeric" className={inputCls} /></Field>
          <Field label="Notes" className="sm:col-span-2"><textarea name="message" rows={4} className={inputCls} /></Field>
          <div className="sm:col-span-2"><Submit>Create lead</Submit></div>
        </form>
      </Card>
    </>
  );
}
