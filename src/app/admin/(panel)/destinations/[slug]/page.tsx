import { notFound } from 'next/navigation';
import Icon from '@/components/Icon';
import Img from '@/components/Img';
import { PageHeader, Card, Field, Notice, inputCls, btnGhost } from '@/components/admin/ui';
import { Submit } from '@/components/admin/client';
import { requireUser } from '@/lib/auth';
import { getDest } from '@/lib/data';
import { getDestOverride } from '@/lib/content';
import { listMedia } from '@/lib/admin/media';
import { saveDestination } from '@/lib/admin/catalog';

export const metadata = { title: 'Edit destination' };
export default async function EditDest({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string>> }) {
  await requireUser('destinations');
  const { slug } = await params;
  const sp = await searchParams;
  const d = getDest(slug);
  if (!d) notFound();
  const o = getDestOverride(slug);
  const media = listMedia().slice(0, 60);
  return (
    <>
      <PageHeader title={d.name} sub={`${d.kind} · ${d.count} packages`} back={['Destinations', '/admin/destinations']}>
        <a href={`/destinations/${slug}`} target="_blank" className={btnGhost}><Icon name="globe" size={15} /> View on site</a>
      </PageHeader>
      <Notice sp={sp} />
      <form action={saveDestination} className="grid gap-6 lg:grid-cols-[1fr_1fr]">
        <input type="hidden" name="slug" value={slug} />
        <Card title="Photo">
          <div className="mb-4 aspect-[16/10] overflow-hidden rounded-xl"><Img src={d.image} alt={d.name} label="No photo" /></div>
          <Field label="Upload a new photo" hint="Landscape, at least 1600px wide"><input type="file" name="imageFile" accept="image/*" className="block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-sm file:font-semibold" /></Field>
          <Field label="…or choose from the media library" className="mt-3">
            <select name="image" defaultValue={o?.image || ''} className={inputCls}><option value="">Default photo</option>{media.map((m) => <option key={m.id} value={`/api/media/${m.file}`}>{m.original || m.file}</option>)}</select>
          </Field>
          <label className="mt-3 flex items-center gap-2 text-sm"><input type="checkbox" name="clearImage" className="h-4 w-4" /> Go back to the default photo</label>
        </Card>
        <Card title="Content">
          <Field label="Intro text" hint="Optional — shown at the top of the destination page"><textarea name="intro" rows={6} defaultValue={o?.intro || ''} className={inputCls} /></Field>
          <label className="mt-4 flex items-center gap-2 text-sm"><input type="checkbox" name="featured" defaultChecked={!!o?.featured} className="h-4 w-4 accent-[#2b3a63]" /> Pin to the top of menus and home page</label>
          <div className="mt-5"><Submit /></div>
        </Card>
      </form>
    </>
  );
}
