'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

export type MiniPkg = { id: string; slug: string; name: string; price: number; nights: number; image: string; tourType: string };
type Ctx = {
  wish: MiniPkg[]; compare: MiniPkg[];
  toggleWish: (p: MiniPkg) => void; toggleCompare: (p: MiniPkg) => void;
  isWished: (id: string) => boolean; isCompared: (id: string) => boolean; clearCompare: () => void;
};
const StoreCtx = createContext<Ctx | null>(null);

const read = (k: string): MiniPkg[] => { try { return JSON.parse(localStorage.getItem(k) || '[]'); } catch { return []; } };
const write = (k: string, v: MiniPkg[]) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [wish, setWish] = useState<MiniPkg[]>([]);
  const [compare, setCompare] = useState<MiniPkg[]>([]);
  useEffect(() => { setWish(read('tb-wish')); setCompare(read('tb-compare')); }, []);
  const toggleWish = useCallback((p: MiniPkg) => setWish((w) => { const n = w.some((x) => x.id === p.id) ? w.filter((x) => x.id !== p.id) : [...w, p]; write('tb-wish', n); return n; }), []);
  const toggleCompare = useCallback((p: MiniPkg) => setCompare((c) => {
    const n = c.some((x) => x.id === p.id) ? c.filter((x) => x.id !== p.id) : [...c, p].slice(-3);
    write('tb-compare', n); return n;
  }), []);
  const clearCompare = useCallback(() => { setCompare([]); write('tb-compare', []); }, []);
  const value = useMemo(() => ({
    wish, compare, toggleWish, toggleCompare, clearCompare,
    isWished: (id: string) => wish.some((x) => x.id === id),
    isCompared: (id: string) => compare.some((x) => x.id === id),
  }), [wish, compare, toggleWish, toggleCompare, clearCompare]);
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export const useStore = () => {
  const c = useContext(StoreCtx);
  if (!c) throw new Error('StoreProvider missing');
  return c;
};
