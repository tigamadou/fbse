import { api } from './client';
import type { paths } from './schema';
import type { Langue } from '@/i18n/langues';

export type Selections = paths['/api/v1/selections']['get']['responses'][200]['content']['application/json'];
export type Selection = paths['/api/v1/selections/{slug}']['get']['responses'][200]['content']['application/json'];
export type SelectionResume = Selections['selections'][number];
export type Categorie = SelectionResume['categorie'];
export type Echeance = Selections['echeances'][number];
export type Resultat = Selections['palmares'][number];

export type CriteresSelections = { jeu?: string; categorie?: Categorie };
export type LectureSelections = { etat: 'ok'; selections: Selections } | { etat: 'indisponible' };
export type LectureSelection =
  { etat: 'ok'; selection: Selection } | { etat: 'introuvable' | 'supprime' | 'indisponible' };

/** Écrit la cause avant de rendre « indisponible ». Seul le chemin demandé est écrit, sans sa requête. */
function indisponible(chemin: string, cause: unknown): { etat: 'indisponible' } {
  const debut = `Sélections indisponibles : ${chemin} :`;
  if (typeof cause === 'number') console.error(`${debut} statut ${cause}`);
  else console.error(debut, cause);
  return { etat: 'indisponible' };
}

/** La liste filtrée, le palmarès et les échéances, pour le code exécuté sur le serveur. */
export async function lireSelections(criteres: CriteresSelections, langue: Langue): Promise<LectureSelections> {
  const chemin = '/api/v1/selections';
  const client = api();
  try {
    const { data, response } = await client.GET(chemin, {
      params: { query: { ...criteres, langue } },
      signal: AbortSignal.timeout(3000),
    });
    return response.status === 200 && data ? { etat: 'ok', selections: data } : indisponible(chemin, response.status);
  } catch (erreur) {
    return indisponible(chemin, erreur);
  }
}

/** La fiche d'une sélection publiée, pour le code exécuté sur le serveur. */
export async function lireSelection(slug: string, langue: Langue): Promise<LectureSelection> {
  // Vérifié avant l'appel : un segment « .. » atteindrait une autre route de l'API
  if (!/^[A-Za-z0-9_-]{1,200}$/.test(slug)) return { etat: 'introuvable' };

  const chemin = `/api/v1/selections/${slug}`;
  const client = api();
  try {
    const { data, response } = await client.GET('/api/v1/selections/{slug}', {
      params: { path: { slug }, query: { langue } },
      signal: AbortSignal.timeout(3000),
    });
    if (response.status === 404) return { etat: 'introuvable' };
    if (response.status === 410) return { etat: 'supprime' };
    return response.status === 200 && data ? { etat: 'ok', selection: data } : indisponible(chemin, response.status);
  } catch (erreur) {
    return indisponible(chemin, erreur);
  }
}
