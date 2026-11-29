'use client';
import { createContext, useContext } from 'react';
import type { PublicSite } from '@/lib/content';
import { waHref } from '@/lib/site';

const Ctx = createContext<PublicSite | null>(null);
export function SiteProvider({ site, children }: { site: PublicSite; children: React.ReactNode }) {
  return <Ctx.Provider value={site}>{children}</Ctx.Provider>;
}
export function useSite() {
  const s = useContext(Ctx);
  if (!s) throw new Error('SiteProvider missing');
  return { ...s, wa: (text: string) => waHref(s.whatsapp, text) };
}
