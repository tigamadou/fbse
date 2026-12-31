import { estProduction } from '@/config/site';
import { CAS, lireCas } from '../cas';

export const dynamic = 'force-dynamic';

/** La source que les démonstrations relisent : sans elle, la première relecture rechargerait la page. */
export function GET(requete: Request): Response {
  if (estProduction()) return new Response(null, { status: 404 });
  return Response.json(CAS[lireCas(new URL(requete.url).searchParams.get('cas'))]());
}
