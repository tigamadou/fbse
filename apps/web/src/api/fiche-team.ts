/** Forme de la fiche d'une team : contrat de la spec 3b, § 18. */
import { api } from './client';
import type { DepartementCite, JeuCite, Mois, Periode, RoleTenu, TeamCitee, TournoisDuProfil } from './fiche-joueur';
import type { ImageServie } from './images';
import type { Langue } from '@/i18n/langues';

export type JoueurCite = { slug: string; pseudo: string; nom: string | null; image: ImageServie | null };

export type FicheTeam = TeamCitee & {
  logo: ImageServie | null;
  ville: string;
  departement: DepartementCite;
  jeux: JeuCite[];
  creation: Mois | null;
  club: { slug: string; nom: string; sigle: string } | null;
  /** Personnes de l'effectif actuel, puis celles retenues. */
  membres: number;
  non_affiches: number;
  effectif: { joueur: JoueurCite; roles: RoleTenu[]; depuis: Mois }[];
  passages: (RoleTenu & Periode & { joueur: JoueurCite })[];
  /** Personnes, jamais des passages. */
  absents_historique: number;
  tournois: TournoisDuProfil;
  lien: { prefixe: string; code: string };
};

/** La fiche d'une team, pour le code exécuté sur le serveur. */
export async function lireFicheTeam(
  slug: string,
  langue: Langue,
): Promise<{ etat: 'ok'; team: FicheTeam } | { etat: 'introuvable' | 'indisponible' }> {
  // Vérifié avant l'appel : un segment « .. » atteindrait une autre route de l'API
  if (!/^[A-Za-z0-9_-]{1,200}$/.test(slug)) return { etat: 'introuvable' };

  const debut = `Teams indisponibles : /api/v1/teams/${slug} :`;
  const client = api();
  try {
    const { data, response } = await client.GET('/api/v1/teams/{slug}', {
      params: { path: { slug }, query: { langue } },
      signal: AbortSignal.timeout(3000),
    });
    if (response.status === 404) return { etat: 'introuvable' };
    if (response.status === 200 && data) return { etat: 'ok', team: data };
    console.error(`${debut} statut ${response.status}`);
  } catch (erreur) {
    console.error(debut, erreur);
  }
  return { etat: 'indisponible' };
}
