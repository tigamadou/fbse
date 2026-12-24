import { api } from './client';
import type { Accueil } from './contenus';
import type { Langue } from '@/i18n/langues';

const CHEMIN = '/api/v1/accueil';

/** Écrit la cause avant de rendre « null ». Seul le chemin demandé à l'API est écrit, sans sa requête. */
function indisponible(cause: unknown): null {
  const debut = `Accueil indisponible : ${CHEMIN} :`;
  if (typeof cause === 'number') console.error(`${debut} statut ${cause}`);
  else console.error(debut, cause);
  return null;
}

/** Tout l'accueil, pour le code exécuté sur le serveur ; `null` si l'API ne répond pas dans le délai (en ms). */
export async function lireAccueil(langue: Langue, delai = 3000): Promise<Accueil | null> {
  const client = api();
  try {
    const { data, response } = await client.GET(CHEMIN, {
      params: { query: { langue } },
      signal: AbortSignal.timeout(delai),
    });
    return response.status === 200 && data ? data : indisponible(response.status);
  } catch (erreur) {
    return indisponible(erreur);
  }
}
