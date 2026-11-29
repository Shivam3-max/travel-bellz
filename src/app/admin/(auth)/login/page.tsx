import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { LoginForm } from '@/components/admin/AuthForms';
import { currentUser, userCount } from '@/lib/auth';
export const metadata: Metadata = { title: 'Admin sign in', robots: { index: false } };
export default async function Login({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  if (userCount() === 0) redirect('/admin/setup');
  if (await currentUser()) redirect('/admin');
  const { next } = await searchParams;
  return (<><h1 className="font-display text-xl font-bold text-slate-900">Sign in</h1><p className="mb-6 mt-1 text-sm text-slate-500">Manage leads, packages, banners and site content.</p><LoginForm next={next} /></>);
}
