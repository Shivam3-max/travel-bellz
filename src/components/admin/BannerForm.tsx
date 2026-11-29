import Img from '@/components/Img';
import { Card, Field, inputCls } from './ui';
import { Submit } from './client';
import { saveBanner } from '@/lib/admin/catalog';
import { BANNER_SLOTS, type Banner } from '@/lib/content';

const file = 'block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-sm file:font-semibold';
export default function BannerForm({ b, slot }: { b?: Banner; slot?: string }) {
  return (
    <form action={saveBanner} className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
      <input type="hidden" name="id" value={b?.id || ''} />
      <input type="hidden" name="image" value={b?.image || ''} />
      <input type="hidden" name="mobile_image" value={b?.mobile_image || ''} />
      <Card title="Banner images">
        {b?.image && <div className="mb-4 aspect-[1920/720] overflow-hidden rounded-xl"><Img src={b.image} alt="Current banner" /></div>}
        <Field label={b ? 'Replace desktop image' : 'Desktop image *'} hint="1920 × 720 px recommended (8 MB max)"><input type="file" name="imageFile" accept="image/*" required={!b} className={file} /></Field>
        <Field label="Mobile image (optional)" hint="1080 × 1200 px. Falls back to the desktop image." className="mt-4"><input type="file" name="mobileFile" accept="image/*" className={file} /></Field>
        {b?.mobile_image && <p className="mt-2 text-xs text-slate-500">Mobile image uploaded.</p>}
      </Card>
      <Card title="Placement & text">
        <div className="space-y-4">
          <Field label="Page"><select name="slot" defaultValue={b?.slot || slot || 'home'} className={inputCls}>{BANNER_SLOTS.map((s) => <option key={s.slot} value={s.slot}>{s.label}</option>)}</select></Field>
          <Field label="Headline" hint="Leave empty to keep the page’s own title"><input name="title" defaultValue={b?.title || ''} maxLength={140} className={inputCls} /></Field>
          <Field label="Sub-headline"><input name="subtitle" defaultValue={b?.subtitle || ''} maxLength={300} className={inputCls} /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Button label"><input name="cta_label" defaultValue={b?.cta_label || ''} maxLength={40} placeholder="Explore offers" className={inputCls} /></Field>
            <Field label="Button link"><input name="cta_link" defaultValue={b?.cta_link || ''} placeholder="/deals" className={inputCls} /></Field>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <Field label="Order"><input name="sort" type="number" defaultValue={b?.sort ?? 0} className={inputCls} /></Field>
            <Field label="Show from"><input name="starts_at" type="date" defaultValue={b?.starts_at || ''} className={inputCls} /></Field>
            <Field label="Until"><input name="ends_at" type="date" defaultValue={b?.ends_at || ''} className={inputCls} /></Field>
          </div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="show_text" defaultChecked={b ? !!b.show_text : true} className="h-4 w-4 accent-[#2b3a63]" /> Show headline text over the image (turn off if the text is part of the artwork)</label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked={b ? !!b.active : true} className="h-4 w-4 accent-[#2b3a63]" /> Active</label>
          <Submit>{b ? 'Save banner' : 'Add banner'}</Submit>
        </div>
      </Card>
    </form>
  );
}
