import Img from '@/components/Img';
import { Card, Field, inputCls } from './ui';
import { Submit } from './client';
import DetailEditor from './DetailEditor';
import { saveCustomPackage } from '@/lib/admin/catalog';
import { listMedia } from '@/lib/admin/media';
import { htmlToText } from '@/lib/admin/text';
import manifest from '@/data/generated/images.json';
import type { Pkg, PkgDetail } from '@/lib/types';

const THEMES = ['honeymoon', 'family', 'luxury', 'pilgrimage', 'adventure', 'wildlife', 'youth', 'festive', 'winter', 'cruise', 'seniors'];
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const REGIONS = ['Europe', 'Middle East', 'South East Asia', 'East Asia', 'Indian Ocean & Neighbours', 'Australia & Pacific', 'Americas', 'Africa', 'Central Asia & Caucasus', 'More Destinations'];
const INCL: [string, string][] = [['flights', 'Flights included'], ['flightsOptional', 'Flights optional'], ['sightseeing', 'Sightseeing'], ['meals', 'Meals'], ['transfers', 'Transfers'], ['visa', 'Visa'], ['tourManager', 'Tour manager'], ['insurance', 'Insurance']];
const box = 'h-4 w-4 accent-[#2b3a63]';

export default function CustomPackageForm({ p, detail, status }: { p?: Partial<Pkg>; detail?: PkgDetail | null; status?: string }) {
  const days = (detail?.itinerary || []).map((d) => ({ title: d.title, city: d.city, text: htmlToText(d.html), meals: d.meals, stay: htmlToText(d.stay) }));
  const first = Object.keys(detail?.includes || {})[0];
  const media = listMedia().slice(0, 40);
  const destImgs = (manifest as string[]).filter((m) => m.startsWith('dest/')).map((m) => m.slice(5));
  return (
    <form action={saveCustomPackage} className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
      <input type="hidden" name="id" value={p?.id && !p.id.startsWith('PKG') ? p.id : ''} />
      <div className="space-y-6">
        <Card title="Basics">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Package name *" className="sm:col-span-2"><input name="name" required defaultValue={p?.name} maxLength={120} className={inputCls} /></Field>
            <Field label="India or international"><select name="scope" defaultValue={p?.scope || 'india'} className={inputCls}><option value="india">India</option><option value="international">International</option></select></Field>
            <Field label="Tour type"><select name="tourType" defaultValue={p?.tourType || 'customised'} className={inputCls}><option value="customised">Customised (private)</option><option value="group">Group tour</option></select></Field>
            <Field label="State (India)" hint="e.g. Jammu and Kashmir"><input name="state" defaultValue={p?.state} className={inputCls} /></Field>
            <Field label="Country (international)" hint="Main country"><input name="country" defaultValue={p?.scope === 'international' ? p?.country : ''} className={inputCls} /></Field>
            <Field label="Region (international)"><select name="region" defaultValue={p?.region || ''} className={inputCls}><option value="">—</option>{REGIONS.map((r) => <option key={r}>{r}</option>)}</select></Field>
            <Field label="Route — one city per line" hint="City : nights   e.g. Srinagar : 3" className="sm:col-span-2"><textarea name="cities" rows={4} required defaultValue={(p?.cities || []).map((c) => `${c.name} : ${c.nights}`).join('\n')} className={inputCls} /></Field>
            <Field label="Highlight line" className="sm:col-span-2" hint="Short selling line under the title"><input name="highlight" defaultValue={p?.highlight} maxLength={400} className={inputCls} /></Field>
          </div>
        </Card>
        <Card title="Day-wise itinerary"><DetailEditor initial={days} /></Card>
        <Card title="Inclusions & notes">
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Inclusions" hint="One per line"><textarea name="includes" rows={7} defaultValue={(detail?.includes?.[first] || []).join('\n')} className={inputCls} /></Field>
            <Field label="Exclusions" hint="One per line"><textarea name="excludes" rows={7} defaultValue={(detail?.excludes?.[first] || []).join('\n')} className={inputCls} /></Field>
            <Field label="Hotels" hint="Hotel name | City | Stars" className="md:col-span-2"><textarea name="hotels" rows={3} defaultValue={(Object.values(detail?.hotels || {})[0] || []).map((h) => [h.name, h.city, h.stars].filter(Boolean).join(' | ')).join('\n')} className={inputCls} /></Field>
            <Field label="Things to note" hint="One per line" className="md:col-span-2"><textarea name="notes" rows={3} defaultValue={(detail?.thingsToNote || []).join('\n')} className={inputCls} /></Field>
          </div>
        </Card>
      </div>
      <div className="space-y-6">
        <Card title="Publish">
          <div className="space-y-4">
            <Field label="Status"><select name="status" defaultValue={status || 'draft'} className={inputCls}><option value="draft">Draft — not on website</option><option value="published">Published — live on website</option></select></Field>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="featured" defaultChecked={!!p?.featured} className={box} /> Feature on home page</label>
            <Submit>{p?.id && !p.id.startsWith('PKG') ? 'Save package' : 'Create package'}</Submit>
          </div>
        </Card>
        <Card title="Prices per adult (₹)" sub="Twin sharing. Fill at least one class.">
          <div className="space-y-3">
            {(['standard', 'value', 'premium'] as const).map((k) => (
              <div key={k} className="grid grid-cols-[90px_1fr_1fr] items-center gap-2">
                <span className="text-sm font-medium capitalize">{k}</span>
                <input name={`price_${k}`} inputMode="numeric" placeholder="Price" defaultValue={p?.classes?.[k]?.price || ''} className={inputCls} aria-label={`${k} price`} />
                <input name={`strike_${k}`} inputMode="numeric" placeholder="Strike-through" defaultValue={p?.classes?.[k]?.strike || ''} className={inputCls} aria-label={`${k} strike-through price`} />
              </div>
            ))}
            <Field label="Badge"><input name="badge" defaultValue={p?.badge} maxLength={40} placeholder="e.g. Travel Bellz Special" className={inputCls} /></Field>
            <Field label="Offer line"><input name="offer" defaultValue={p?.offer} maxLength={200} className={inputCls} /></Field>
          </div>
        </Card>
        <Card title="Photo">
          <div className="mb-3 aspect-[16/10] overflow-hidden rounded-xl"><Img src={p?.image} alt="Package photo" label="No photo yet" /></div>
          <Field label="Upload a photo" hint="JPG/PNG/WebP, up to 8 MB, landscape"><input type="file" name="imageFile" accept="image/*" className="block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-sm file:font-semibold" /></Field>
          <Field label="…or use an existing image" className="mt-3">
            <select name="image" defaultValue={p?.image || ''} className={inputCls}>
              <option value="">None</option>
              <optgroup label="Uploaded">{media.map((m) => <option key={m.id} value={`/api/media/${m.file}`}>{m.original || m.file}</option>)}</optgroup>
              <optgroup label="Destination photos">{destImgs.map((d) => <option key={d} value={d}>{d}</option>)}</optgroup>
            </select>
          </Field>
        </Card>
        <Card title="Gallery">
          <p className="mb-3 text-xs text-slate-500">Up to 8 extra photos shown on the package page next to the main photo. Untick a photo to remove it.</p>
          {(p?.gallery || []).length > 0 && (
            <div className="mb-3 grid grid-cols-4 gap-2">
              {(p?.gallery || []).map((g) => (
                <label key={g} className="relative block aspect-square overflow-hidden rounded-lg border border-slate-200">
                  <Img src={g} alt="Gallery photo" />
                  <input type="checkbox" name="gallery" value={g} defaultChecked className="absolute left-1.5 top-1.5 h-4 w-4 accent-[#2b3a63]" aria-label="Keep this photo" />
                </label>
              ))}
            </div>
          )}
          <Field label="Add photos" hint="Select several at once · JPG/PNG/WebP, up to 8 MB each"><input type="file" name="galleryFiles" accept="image/*" multiple className="block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-sm file:font-semibold" /></Field>
        </Card>
        <Card title="Inclusions, themes & months">
          <p className="mb-2 text-xs font-semibold text-slate-600">Includes</p>
          <div className="grid grid-cols-2 gap-2 text-sm">{INCL.map(([k, l]) => <label key={k} className="flex items-center gap-2"><input type="checkbox" name={`incl_${k}`} defaultChecked={!!(p?.incl as Record<string, boolean> | undefined)?.[k] || (!p && ['sightseeing', 'meals', 'transfers'].includes(k))} className={box} />{l}</label>)}</div>
          <p className="mb-2 mt-4 text-xs font-semibold text-slate-600">Themes</p>
          <div className="flex flex-wrap gap-2 text-sm">{THEMES.map((t) => <label key={t} className="flex items-center gap-1.5 rounded-full border border-slate-200 px-2.5 py-1 capitalize"><input type="checkbox" name="themes" value={t} defaultChecked={p?.themes?.includes(t)} className="h-3.5 w-3.5 accent-[#2b3a63]" />{t}</label>)}</div>
          <p className="mb-2 mt-4 text-xs font-semibold text-slate-600">Best months</p>
          <div className="grid grid-cols-6 gap-1.5 text-xs">{MONTHS.map((m) => <label key={m} className="flex items-center gap-1"><input type="checkbox" name="months" value={m} defaultChecked={p?.months?.includes(m)} className="h-3.5 w-3.5 accent-[#2b3a63]" />{m.slice(0, 1) + m.slice(1).toLowerCase()}</label>)}</div>
          <Field label="Departure cities" hint="One per line, e.g. Chandigarh" className="mt-4"><textarea name="hubs" rows={3} defaultValue={(p?.hubs || []).join('\n')} className={inputCls} /></Field>
        </Card>
      </div>
    </form>
  );
}
