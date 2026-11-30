import type { Metadata } from 'next';
import Sidebar, { type NavItem } from '@/components/admin/Sidebar';
import UploadCompressor from '@/components/admin/UploadCompressor';
import { requireUser, can, ROLE_LABEL } from '@/lib/auth';
import { logoutAction } from '@/lib/admin/auth-actions';
import { get } from '@/lib/db';
import { basePackages } from '@/lib/data';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: { default: 'Admin', template: '%s · Travel Bellz Admin' }, robots: { index: false, follow: false } };

const NAV: (NavItem & { area: string })[] = [
  { href: '/admin', label: 'Dashboard', icon: 'grid', group: 'Overview', area: 'dashboard' },
  { href: '/admin/leads', label: 'Leads & enquiries', icon: 'users', group: 'Overview', area: 'leads' },
  { href: '/admin/custom-packages', label: 'Packages', icon: 'sparkle', group: 'Catalogue', area: 'packages' },
  { href: '/admin/packages', label: 'Thomas Cook packages', icon: 'sun', group: 'Catalogue', area: 'packages' },
  { href: '/admin/destinations', label: 'Destinations', icon: 'pin', group: 'Catalogue', area: 'destinations' },
  { href: '/admin/banners', label: 'Hero banners', icon: 'camera', group: 'Catalogue', area: 'banners' },
  { href: '/admin/visa', label: 'Visa countries', icon: 'passport', group: 'Services', area: 'visa' },
  { href: '/admin/forex', label: 'Forex rates', icon: 'currency', group: 'Services', area: 'forex' },
  { href: '/admin/testimonials', label: 'Testimonials', icon: 'star', group: 'Content', area: 'testimonials' },
  { href: '/admin/faqs', label: 'FAQs', icon: 'info', group: 'Content', area: 'faqs' },
  { href: '/admin/media', label: 'Media library', icon: 'doc', group: 'Content', area: 'media' },
  { href: '/admin/users', label: 'Staff & roles', icon: 'shield', group: 'System', area: 'users' },
  { href: '/admin/settings', label: 'Site settings', icon: 'sliders', group: 'System', area: 'settings' },
  { href: '/admin/activity', label: 'Activity log', icon: 'clock', group: 'System', area: 'activity' },
  { href: '/admin/sync', label: 'Data & sync', icon: 'route', group: 'System', area: 'sync' },
];

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const newLeads = get<{ n: number }>("SELECT COUNT(*) n FROM leads WHERE status='new'" + (user.role === 'agent' ? ' AND (assigned_to IS NULL OR assigned_to=' + user.id + ')' : ''))!.n;
  // the imported Thomas Cook catalogue page only matters while that catalogue has packages
  const items = NAV.filter((n) => can(user, n.area) && (n.href !== '/admin/packages' || basePackages().length > 0)).map(({ area, ...n }) => ({ ...n, badge: n.href === '/admin/leads' ? newLeads : undefined }));
  return (
    <div className="min-h-screen bg-[#f3f5f9] text-slate-900">
      <UploadCompressor />
      <Sidebar items={items} user={{ name: user.name, role: ROLE_LABEL[user.role] }} logout={logoutAction} />
      <div className="lg:pl-64"><main className="mx-auto max-w-[1280px] px-4 py-6 md:px-8 md:py-8">{children}</main></div>
    </div>
  );
}
