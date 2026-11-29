import { getPackageById } from '@/lib/data';
export async function GET(req: Request) {
  const ids = (new URL(req.url).searchParams.get('ids') || '').split(',').filter(Boolean).slice(0, 30);
  return Response.json(ids.map((id) => getPackageById(id)).filter(Boolean));
}
