import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { SetupForm } from '@/components/admin/AuthForms';
import { userCount } from '@/lib/auth';
export const metadata: Metadata = { title: 'Admin setup', robots: { index: false } };
export default function Setup() {
  if (userCount() > 0) redirect('/admin/login');
  return (<><h1 className="font-display text-xl font-bold text-slate-900">Create the super admin</h1><p className="mb-6 mt-1 text-sm text-slate-500">First-time setup. This account can manage everything, including other staff accounts.</p><SetupForm /></>);
}
