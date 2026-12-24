import { api } from './client';
import type { paths } from './schema';
import type { Langue } from '@/i18n/langues';

export type Partenaires = paths['/api/v1/partenaires']['get']['responses'][200]['content']['application/json'];
export type Niveau = Partenaires['niveaux'][number]['cle'];
export type LecturePartenaires = { etat: 'ok'; partenaires: Partenaires } | { etat: 'indisponible' };

const CHEMIN = '/api/v1/partenaires';

/** Écrit la cause avant de rendre « indisponible ». */
function indisponible(cause: unknown): LecturePartenaires {
  const debut = `Partenaires indisponibles : ${CHEMIN} :`;
  if (typeof cause === 'number') console.error(`${debut} statut ${cause}`);
  else console.error(debut, cause);
  return { etat: 'indisponible' };
}

/** Partenaires groupés par niveau, pour le code exécuté sur le serveur. */
export async function lirePartenaires(langue: Langue): Promise<LecturePartenaires> {
  const client = api();
  try {
    const { data, response } = await client.GET(CHEMIN, {
      params: { query: { langue } },
      signal: AbortSignal.timeout(3000),
    });
    return response.status === 200 && data ? { etat: 'ok', partenaires: data } : indisponible(response.status);
  } catch (erreur) {
    return indisponible(erreur);
  }
}
