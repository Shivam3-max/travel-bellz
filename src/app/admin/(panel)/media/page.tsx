import { PageHeader, Card, Field, Notice, Empty, fmtDate, inputCls } from '@/components/admin/ui';
import { Submit, ConfirmSubmit } from '@/components/admin/client';
import { requireUser } from '@/lib/auth';
import { listMedia } from '@/lib/admin/media';
import { uploadMedia, deleteMedia } from '@/lib/admin/content-actions';

export const metadata = { title: 'Media library' };
export default async function Media({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  await requireUser('media');
  const sp = await searchParams;
  const files = listMedia();
  return (
    <>
      <PageHeader title="Media library" sub="Images uploaded for banners, packages, destinations and visa pages. Upload here to reuse them anywhere." />
      <Notice sp={sp} />
      <Card title="Upload images" className="mb-6">
        <form action={uploadMedia} className="grid gap-3 md:grid-cols-[2fr_2fr_auto] md:items-end">
          <Field label="Images" hint="JPG, PNG, WebP, AVIF, GIF or SVG · up to 8 MB each"><input type="file" name="files" accept="image/*" multiple required className="block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-sm file:font-semibold" /></Field>
          <Field label="Description (alt text)"><input name="alt" className={inputCls} placeholder="e.g. Dal Lake shikara at sunset" /></Field>
          <Submit pendingText="Uploading…">Upload</Submit>
        </form>
      </Card>
      {files.length === 0 ? <Empty title="No uploads yet" /> : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {files.map((m) => (
            <div key={m.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <a href={`/api/media/${m.file}`} target="_blank"><img src={`/api/media/${m.file}`} alt={m.alt || m.original} className="aspect-[4/3] w-full object-cover" loading="lazy" /></a>
              <div className="p-2.5 text-xs">
                <p className="truncate font-medium" title={m.original}>{m.original}</p>
                <p className="text-slate-400">{Math.round(m.size / 1024)} KB · {fmtDate(m.created_at, false)}</p>
                <input readOnly value={`/api/media/${m.file}`} className="mt-1.5 w-full rounded border border-slate-200 bg-slate-50 px-1.5 py-1 text-[10px] text-slate-500" aria-label="Image URL" />
                <form action={deleteMedia} className="mt-1.5"><input type="hidden" name="id" value={m.id} /><ConfirmSubmit message="Delete this image? Pages using it will show a placeholder." className="text-[11px] font-semibold text-red-600">Delete</ConfirmSubmit></form>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
