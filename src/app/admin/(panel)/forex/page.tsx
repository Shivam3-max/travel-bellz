import { PageHeader, Card, Field, Notice, inputCls } from '@/components/admin/ui';
import { Submit, ConfirmSubmit } from '@/components/admin/client';
import { requireUser } from '@/lib/auth';
import { all } from '@/lib/db';
import { getSettings } from '@/lib/content';
import { saveRates, deleteRate } from '@/lib/admin/content-actions';

export const metadata = { title: 'Forex rates' };
export default async function ForexAdmin({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  await requireUser('forex');
  const sp = await searchParams;
  const rates = all<{ code: string; name: string; flag: string; inr: number; sort: number; active: number }>('SELECT * FROM forex_rates ORDER BY sort, code');
  return (
    <>
      <PageHeader title="Forex rates" sub={`Indicative ₹ rates used by the converter and rate table on the website. Last updated ${getSettings().forexUpdated || '—'}.`} />
      <Notice sp={sp} />
      <form action={saveRates}>
        <Card title="Today’s indicative rates" sub="₹ for 1 unit of foreign currency. Saving stamps today’s date on the website." action={<Submit>Save all rates</Submit>}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead className="text-left text-[11px] uppercase tracking-wider text-slate-400"><tr><th className="py-2">Currency</th><th className="py-2">₹ per unit</th><th className="py-2">Order</th><th className="py-2">Show</th><th /></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {rates.map((r) => (
                  <tr key={r.code}>
                    <td className="py-2 pr-3"><input type="hidden" name="code" value={r.code} /><span className="mr-2">{r.flag}</span><b>{r.code}</b> <span className="text-slate-500">{r.name}</span></td>
                    <td className="py-2 pr-3"><input name={`inr_${r.code}`} defaultValue={r.inr} inputMode="decimal" className={`${inputCls} max-w-[140px]`} aria-label={`${r.code} rate`} /></td>
                    <td className="py-2 pr-3"><input name={`sort_${r.code}`} type="number" defaultValue={r.sort} className={`${inputCls} max-w-[80px]`} aria-label={`${r.code} order`} /></td>
                    <td className="py-2"><input type="checkbox" name={`active_${r.code}`} defaultChecked={!!r.active} className="h-4 w-4 accent-[#2b3a63]" aria-label={`Show ${r.code}`} /></td>
                    <td className="py-2 text-right"><ConfirmSubmit formAction={deleteRate.bind(null, r.code)} message={`Remove ${r.code} from the website?`} className="text-xs font-semibold text-slate-400 hover:text-red-600">Remove</ConfirmSubmit></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-5 grid gap-3 rounded-xl bg-slate-50 p-4 sm:grid-cols-[100px_1fr_80px_140px]">
            <Field label="Add code"><input name="new_code" maxLength={3} placeholder="EUR" className={inputCls} /></Field>
            <Field label="Name"><input name="new_name" placeholder="Euro" className={inputCls} /></Field>
            <Field label="Flag"><input name="new_flag" placeholder="🇪🇺" className={inputCls} /></Field>
            <Field label="₹ per unit"><input name="new_inr" inputMode="decimal" className={inputCls} /></Field>
          </div>
        </Card>
      </form>
      <p className="mt-4 text-xs text-slate-500">These are indicative display rates. Final rates, GST and TCS are confirmed by the forex desk at the time of each transaction.</p>
    </>
  );
}
