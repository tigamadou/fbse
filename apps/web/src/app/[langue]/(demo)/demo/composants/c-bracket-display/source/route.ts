import { estProduction } from '@/config/site';
import { CAS, lireCas } from '../cas';

export const dynamic = 'force-dynamic';

export function GET(requete: Request): Response {
  if (estProduction()) return new Response(null, { status: 404 });
  return Response.json(CAS[lireCas(new URL(requete.url).searchParams.get('cas'))]());
}
