/** Tournois joués d'un joueur ou d'une team : contrat de la spec 4a, § 17. */
import type { Langue } from '@/i18n/langues';
import { api } from './client';
import type { JeuCite, TeamCitee } from './fiche-joueur';

export type TournoiJoue = {
  slug: string;
  nom: string;
  /** Langue réellement servie. */
  langue: Langue;
  /** AAAA-MM-JJ */
  debut: string;
  fin: string;
  statut: 'en-cours' | 'termine';
  jeux: JeuCite[];
  /** Celle qui alignait le joueur ; toujours `null` pour une team. */
  team: TeamCitee | null;
};

export type TournoisJoues = {
  base: number;
  total: number;
  page: number;
  par_page: number;
  tournois: TournoiJoue[];
};

/** Une page des tournois joués, pour le code exécuté sur le serveur ; l'API ramène la page dans les bornes. */
export async function lireTournoisJoues(
  de: 'joueurs' | 'teams',
  slug: string,
  langue: Langue,
  page?: number,
): Promise<{ etat: 'ok'; joues: TournoisJoues } | { etat: 'introuvable' | 'indisponible' }> {
  // Vérifié avant l'appel : un segment « .. » atteindrait une autre route de l'API
  if (!/^[A-Za-z0-9_-]{1,200}$/.test(slug)) return { etat: 'introuvable' };

  const debut = `${de === 'joueurs' ? 'Joueurs' : 'Teams'} indisponibles : /api/v1/${de}/${slug}/tournois :`;
  const client = api();
  const options = {
    params: { path: { slug }, query: { langue, page: page ? String(page) : undefined } },
    signal: AbortSignal.timeout(3000),
  };
  try {
    const { data, response } =
      de === 'joueurs'
        ? await client.GET('/api/v1/joueurs/{slug}/tournois', options)
        : await client.GET('/api/v1/teams/{slug}/tournois', options);
    if (response.status === 404) return { etat: 'introuvable' };
    if (response.status === 200 && data) return { etat: 'ok', joues: data };
    console.error(`${debut} statut ${response.status}`);
  } catch (erreur) {
    console.error(debut, erreur);
  }
  return { etat: 'indisponible' };
}
