import { LogoMark } from '@/components/Logo';
export const dynamic = 'force-dynamic';
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen place-items-center bg-[#f3f5f9] px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 flex justify-center"><LogoMark height={64} /></div>
        <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-[0_20px_50px_-20px_rgba(16,24,40,.25)]">{children}</div>
        <p className="mt-5 text-center text-xs text-slate-400">Travel Bellz admin · authorised staff only</p>
      </div>
    </div>
  );
}
