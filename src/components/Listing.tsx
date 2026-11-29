import Link from 'next/link';
import { Suspense } from 'react';
import PackageCard from './PackageCard';
import Filters, { SortBar } from './Filters';
import EnquiryForm from './EnquiryForm';
import Icon from './Icon';
import { Empty } from './ui';
import { search, facets, type Query } from '@/lib/data';
import type { Pkg } from '@/lib/types';

const PER = 24;

export default function Listing({ base, query, path, hide = [], label }: { base: Pkg[]; query: Query; path: string; hide?: string[]; label?: string }) {
  const list = search(query, base);
  const f = facets(query, base);
  const page = Math.max(1, Number(query.page || 1));
  const shown = list.slice(0, page * PER);
  const nextParams = new URLSearchParams(Object.entries(query).filter(([, v]) => v) as [string, string][]);
  nextParams.set('page', String(page + 1));

  return (
    <div className="grid gap-8 lg:grid-cols-[270px_1fr]">
      <Suspense><Filters facets={f} hide={hide} total={list.length} /></Suspense>
      <div>
        <Suspense><SortBar total={list.length} label={label} /></Suspense>
        {shown.length === 0 ? (
          base.length === 0 ? (
            <Empty title="New packages are on their way" sub="Our planners are adding holidays here. Meanwhile, tell us where and when — we’ll send a tailor-made plan within 24 hours.">
              <Link href="/plan-my-trip" className="btn btn-sun">Plan my trip</Link>
              <Link href="/contact" className="btn btn-ghost">Talk to us</Link>
            </Empty>
          ) : (
          <Empty title="No packages match these filters" sub="Try removing a filter — or let us build this trip for you from scratch.">
            <Link href={path} className="btn btn-ghost">Clear filters</Link>
            <Link href="/plan-my-trip" className="btn btn-sun">Plan a custom trip</Link>
          </Empty>
          )
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {shown.map((p, i) => (
              <div key={p.id} className="contents">
                <PackageCard p={p} />
                {i === 5 && (
                  <div className="card flex flex-col justify-between bg-brand-800 p-6 text-white sm:col-span-2 xl:col-span-1">
                    <div>
                      <span className="grid h-11 w-11 place-items-center rounded-xl bg-sun-400 text-ink-900"><Icon name="sparkle" size={20} /></span>
                      <p className="mt-4 font-display text-xl font-semibold">Can’t decide?</p>
                      <p className="mt-1 text-sm text-brand-100">Tell us your dates and budget — a planner will shortlist the best options for you.</p>
                    </div>
                    <div className="mt-5 rounded-2xl bg-white p-4 text-ink-900"><EnquiryForm compact title="" context={`Listing: ${path}`} /></div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
        {list.length > shown.length && (
          <div className="mt-10 text-center">
            <Link href={`${path}?${nextParams.toString()}`} scroll={false} className="btn btn-ghost">Show more packages ({list.length - shown.length} left)</Link>
          </div>
        )}
      </div>
    </div>
  );
}
