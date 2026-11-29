import Link from 'next/link';
import Icon from '@/components/Icon';
export default function NotFound() {
  return (
    <div className="container-x flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <span className="grid h-16 w-16 place-items-center rounded-2xl bg-brand-50 text-brand-600"><Icon name="route" size={30} /></span>
      <h1 className="mt-5 font-display text-3xl font-bold">This page took a detour</h1>
      <p className="mt-2 max-w-md text-ink-500">The package may have been updated or retired. Try searching, or let us plan something for you.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3"><Link href="/holidays" className="btn btn-primary">Browse holidays</Link><Link href="/plan-my-trip" className="btn btn-ghost">Plan my trip</Link></div>
    </div>
  );
}
