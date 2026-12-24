import { api } from './client';
import type { paths } from './schema';
import type { Langue } from '@/i18n/langues';

export type Presentation = paths['/api/v1/federation']['get']['responses'][200]['content']['application/json'];
export type LecturePresentation = { etat: 'ok'; presentation: Presentation } | { etat: 'indisponible' };

const CHEMIN = '/api/v1/federation';

/** Écrit la cause avant de rendre « indisponible ». */
function indisponible(cause: unknown): LecturePresentation {
  const debut = `Présentation indisponible : ${CHEMIN} :`;
  if (typeof cause === 'number') console.error(`${debut} statut ${cause}`);
  else console.error(debut, cause);
  return { etat: 'indisponible' };
}

/** La présentation de la fédération, pour le code exécuté sur le serveur. */
export async function lirePresentation(langue: Langue): Promise<LecturePresentation> {
  const client = api();
  try {
    const { data, response } = await client.GET(CHEMIN, {
      params: { query: { langue } },
      signal: AbortSignal.timeout(3000),
    });
    return response.status === 200 && data ? { etat: 'ok', presentation: data } : indisponible(response.status);
  } catch (erreur) {
    return indisponible(erreur);
  }
}
