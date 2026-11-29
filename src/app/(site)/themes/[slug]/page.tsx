import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Landing from '@/components/Landing';
import { getPackages, type Query } from '@/lib/data';
import { themeByKey, THEMES } from '@/data/themes';

export function generateStaticParams() { return THEMES.map((t) => ({ slug: t.key })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const t = themeByKey((await params).slug);
  return t ? { title: t.title, description: t.intro } : {};
}
export default async function ThemePage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<Query> }) {
  const { slug } = await params;
  const t = themeByKey(slug);
  if (!t) notFound();
  const base = getPackages().filter((p) => p.themes.includes(slug));
  return <Landing slot="themes" eyebrow="Travel by theme" title={t.title} sub={t.sub} intro={t.intro} points={t.points} image={t.image} base={base} q={await searchParams} path={`/themes/${slug}`} crumb={t.label} hide={['theme']} split />;
}
