import { PageHeader, Card, Field, Notice, inputCls } from '@/components/admin/ui';
import { Submit } from '@/components/admin/client';
import { requireUser } from '@/lib/auth';
import { getSettings } from '@/lib/content';
import { saveSettings, testSheet } from '@/lib/admin/content-actions';
import { DEFAULT_SHEET_TAB } from '@/lib/sheet';

export const metadata = { title: 'Site settings' };
export default async function Settings({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  await requireUser('settings');
  const sp = await searchParams;
  const s = getSettings();
  const F = ({ k, label, hint, area }: { k: keyof typeof s; label: string; hint?: string; area?: boolean }) => (
    <Field label={label} hint={hint}>{area ? <textarea name={k} rows={3} defaultValue={String(s[k] ?? '')} className={inputCls} /> : <input name={k} defaultValue={String(s[k] ?? '')} className={inputCls} />}</Field>
  );
  return (
    <>
      <PageHeader title="Site settings" sub="Contact details, social links, the announcement bar and SEO defaults — used across the whole website." />
      <Notice sp={sp} />
      <form action={saveSettings} className="grid gap-6 xl:grid-cols-2">
        <Card title="Business & contact">
          <div className="grid gap-4 sm:grid-cols-2">
            <F k="name" label="Brand name" /><F k="legalName" label="Legal name" />
            <F k="tagline" label="Tagline" /><F k="partnerLine" label="Partner line" hint="Shown in the top bar and footer" />
            <F k="phone" label="Phone (display)" /><F k="whatsapp" label="WhatsApp number" hint="With country code, e.g. 919915919988" />
            <F k="email" label="Email" /><F k="hours" label="Office hours" />
            <div className="sm:col-span-2"><F k="address" label="Office address" area /></div>
            <F k="mapQuery" label="Google Maps search text" hint="Used for “Get directions”" /><F k="gstin" label="GSTIN (optional)" />
            <div className="sm:col-span-2"><F k="mapEmbed" label="Google Maps embed URL" hint="Google Maps → Share → Embed a map → copy only the https://www.google.com/maps/embed?... link" /></div>
          </div>
        </Card>
        <div className="space-y-6">
          <Card title="Announcement bar" sub="A yellow strip above the header on every page. Leave empty to hide.">
            <div className="grid gap-4"><F k="announcement" label="Message" hint="e.g. Diwali offers: up to 20% off on Dubai & Thailand" /><F k="announcementLink" label="Link" hint="e.g. /deals" /></div>
          </Card>
          <Card title="Social links">
            <div className="grid gap-4 sm:grid-cols-2"><F k="instagram" label="Instagram URL" /><F k="facebook" label="Facebook URL" /><F k="youtube" label="YouTube URL" /><F k="linkedin" label="LinkedIn URL" /></div>
          </Card>
          <Card title="SEO & notifications">
            <div className="grid gap-4"><F k="seoTitle" label="Default page title" /><F k="seoDescription" label="Default meta description" area /><F k="leadEmail" label="Lead notification email" hint="Where new enquiries should be emailed once an email service is connected" /></div>
          </Card>
          <Card title="Google Sheet (enquiry log)" sub="Every new enquiry — website forms and leads staff add here — is also added as a row to one tab of your Google Sheet. Setup steps: docs/google-sheet-enquiries.md">
            <div className="grid gap-4">
              <F k="sheetWebhook" label="Apps Script web app URL" hint="https://script.google.com/macros/s/…/exec — leave empty to switch this off" />
              <div className="grid gap-4 sm:grid-cols-2">
                <F k="sheetTab" label="Tab name" hint={`The sheet tab to write to (default “${DEFAULT_SHEET_TAB}”); created if missing`} />
                <F k="sheetSecret" label="Secret word" hint="Must match SECRET in the Apps Script" />
              </div>
            </div>
          </Card>
          <Submit>Save settings</Submit>
        </div>
      </form>
      <form action={testSheet} className="mt-4 flex flex-wrap items-center gap-3 xl:justify-end">
        {sp.sheet === 'ok' && <span className="text-sm font-medium text-emerald-700">Test row sent — check your Google Sheet.</span>}
        <span className="text-sm text-slate-500">Save first, then</span>
        <button className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50" disabled={!s.sheetWebhook}>Send a test row to the Google Sheet</button>
      </form>
    </>
  );
}
