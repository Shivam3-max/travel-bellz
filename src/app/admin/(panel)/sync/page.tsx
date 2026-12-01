import fs from 'node:fs';
import path from 'node:path';
import { PageHeader, Card, Stat, Notice, btnGhost } from '@/components/admin/ui';
import { Submit } from '@/components/admin/client';
import { requireUser } from '@/lib/auth';
import { get } from '@/lib/db';
import { basePackages, getPackages, getDestinations } from '@/lib/data';
import { rebuildData, clearSessions } from '@/lib/admin/system-actions';

export const metadata = { title: 'Data & sync' };
export default async function Sync({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  await requireUser('sync');
  const sp = await searchParams;
  const root = process.cwd();
  let meta: { builtAt?: string } = {};
  try { meta = JSON.parse(fs.readFileSync(path.join(root, 'src/data/generated/meta.json'), 'utf8')); } catch {}
  const count = (d: string) => { try { return fs.readdirSync(path.join(root, d)).length; } catch { return 0; } };
  const withItin = basePackages().filter((p) => p.hasItinerary).length;
  const staffItin = get<{ n: number }>('SELECT COUNT(*) n FROM package_details')!.n;
  const dbSize = (() => { try { return Math.round(fs.statSync(path.join(root, 'data/admin.db')).size / 1024); } catch { return 0; } })();
  return (
    <>
      <PageHeader title="Data & sync" sub="Where the catalogue comes from, and housekeeping." />
      <Notice sp={sp} />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Thomas Cook packages" value={basePackages().length} sub={`from ${count('data/raw/srp')} listing pages`} icon="sun" tone="slate" />
        <Stat label="Live on website" value={getPackages().length} sub="after hides + our own packages" icon="globe" tone="green" />
        <Stat label="With day-wise itinerary" value={withItin + staffItin} sub={`${withItin} from Thomas Cook · ${staffItin} added by staff`} icon="route" tone="amber" />
        <Stat label="Destinations" value={getDestinations().filter((d) => d.count).length} sub={`${count('public/img/dest')} with photos`} icon="pin" tone="slate" />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card title="Refresh the website" sub={`Catalogue data built ${meta.builtAt ? new Date(meta.builtAt).toLocaleString('en-IN') : '—'}`}>
          <p className="text-sm text-slate-600">Clears the site’s page cache so recent changes appear everywhere. Use it if a page still shows old content after an edit. New photos in <code className="rounded bg-slate-100 px-1">public/img</code> go live with the next deploy.</p>
          <form action={rebuildData} className="mt-4"><Submit pendingText="Refreshing…">Refresh now</Submit></form>
        </Card>
        <Card title="About Thomas Cook updates">
          <p className="text-sm text-slate-600">Package lists were collected from thomascook.in. Thomas Cook’s site now blocks automated collection, so new packages and price changes can’t be pulled in automatically.</p>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-600">
            <li>Adjust prices and offers in <b>Thomas Cook packages</b>.</li>
            <li>Add missing itineraries from the Thomas Cook brochure on each package’s edit page.</li>
            <li>Ask Thomas Cook for a partner data feed (B2B portal / API) — that is the reliable long-term source.</li>
          </ul>
        </Card>
        <Card title="Backup">
          <p className="text-sm text-slate-600">Download the admin database (leads, staff, banners, settings — {dbSize} KB). Keep it somewhere safe; it contains customer details.</p>
          <a href="/admin/export/backup" className={`${btnGhost} mt-4`}>Download backup</a>
        </Card>
        <Card title="Housekeeping">
          <p className="text-sm text-slate-600">Remove expired sign-in sessions.</p>
          <form action={clearSessions} className="mt-4"><Submit pendingText="Cleaning…">Clear expired sessions</Submit></form>
        </Card>
      </div>
    </>
  );
}
