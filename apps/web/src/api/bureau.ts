import { api } from './client';
import type { paths } from './schema';
import type { Langue } from '@/i18n/langues';

export type Bureau = paths['/api/v1/federation/bureau']['get']['responses'][200]['content']['application/json'];
export type LectureBureau = { etat: 'ok'; bureau: Bureau } | { etat: 'indisponible' };

const CHEMIN = '/api/v1/federation/bureau';

/** Écrit la cause avant de rendre « indisponible ». */
function indisponible(cause: unknown): LectureBureau {
  const debut = `Bureau indisponible : ${CHEMIN} :`;
  if (typeof cause === 'number') console.error(`${debut} statut ${cause}`);
  else console.error(debut, cause);
  return { etat: 'indisponible' };
}

/** Bureau, commissions et ligues, pour le code exécuté sur le serveur. */
export async function lireBureau(langue: Langue): Promise<LectureBureau> {
  const client = api();
  try {
    const { data, response } = await client.GET(CHEMIN, {
      params: { query: { langue } },
      signal: AbortSignal.timeout(3000),
    });
    return response.status === 200 && data ? { etat: 'ok', bureau: data } : indisponible(response.status);
  } catch (erreur) {
    return indisponible(erreur);
  }
}
