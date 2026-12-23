import { api } from './client';
import type { ArticleResume, Bloc, Categorie } from './contenus';
import type { Langue } from '@/i18n/langues';

export type Liste = {
  vedette: ArticleResume | null;
  articles: ArticleResume[];
  page: number;
  par_page: number;
  total: number;
};

export type Article = ArticleResume & {
  description_photo: string;
  legende: string;
  credit: string;
  signature: string;
  corps: Bloc[];
  tournoi: { slug: string; nom: string; code: string; debut: string; lieu: string; langue: Langue } | null;
  lies: ArticleResume[];
  lien: { prefixe: string; code: string };
};

export type CriteresListe = { categorie?: Categorie; q?: string; page?: number };
export type LectureListe = { etat: 'ok'; liste: Liste } | { etat: 'indisponible' };
export type LectureArticle = { etat: 'ok'; article: Article } | { etat: 'introuvable' | 'supprime' | 'indisponible' };

/**
 * Écrit la cause avant de rendre « indisponible ». Seul le chemin demandé à l'API est écrit, sans sa requête : la saisie
 * du visiteur n'entre pas dans les journaux.
 */
function indisponible(chemin: string, cause: unknown): { etat: 'indisponible' } {
  const debut = `Actualités indisponibles : ${chemin} :`;
  if (typeof cause === 'number') console.error(`${debut} statut ${cause}`);
  else console.error(debut, cause);
  return { etat: 'indisponible' };
}

/** Une page de la liste, pour le code exécuté sur le serveur. */
export async function lireListe(criteres: CriteresListe, langue: Langue): Promise<LectureListe> {
  const chemin = '/api/v1/actualites';
  const client = api();
  try {
    const { data, response } = await client.GET(chemin, {
      // Le schéma décrit « page » en texte : l'API la ramène elle-même dans les bornes
      params: { query: { ...criteres, page: criteres.page?.toString(), langue } },
      signal: AbortSignal.timeout(3000),
    });
    return response.status === 200 && data ? { etat: 'ok', liste: data } : indisponible(chemin, response.status);
  } catch (erreur) {
    return indisponible(chemin, erreur);
  }
}

/** Un article visible, pour le code exécuté sur le serveur. */
export async function lireArticle(slug: string, langue: Langue): Promise<LectureArticle> {
  // Vérifié avant l'appel : un segment « .. » atteindrait une autre route de l'API
  if (!/^[A-Za-z0-9_-]{1,200}$/.test(slug)) return { etat: 'introuvable' };

  const chemin = `/api/v1/actualites/${slug}`;
  const client = api();
  try {
    const { data, response } = await client.GET('/api/v1/actualites/{slug}', {
      params: { path: { slug }, query: { langue } },
      signal: AbortSignal.timeout(3000),
    });
    if (response.status === 404) return { etat: 'introuvable' };
    if (response.status === 410) return { etat: 'supprime' };
    return response.status === 200 && data ? { etat: 'ok', article: data } : indisponible(chemin, response.status);
  } catch (erreur) {
    return indisponible(chemin, erreur);
  }
}
