import { api } from './client';
import type { Accueil } from './contenus';
import type { Langue } from '@/i18n/langues';

/** Tout l'accueil, pour le code exécuté sur le serveur ; `null` si l'API ne répond pas dans le délai (en ms). */
export async function lireAccueil(langue: Langue, delai = 3000): Promise<Accueil | null> {
  const client = api();
  try {
    const { data, response } = await client.GET('/api/v1/accueil', {
      params: { query: { langue } },
      signal: AbortSignal.timeout(delai),
    });
    return response.status === 200 && data ? data : null;
  } catch {
    return null;
  }
}
