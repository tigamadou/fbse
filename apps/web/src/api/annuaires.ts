import { api } from './client';
import type { Parametres } from '@/composants/FilterChips/adresse';
import type { Langue } from '@/i18n/langues';
import type { ImageServie } from './images';

export type JeuCite = { slug: string; nom: string; code: string };
export type TeamCitee = { slug: string; nom: string; tag: string };
export type DepartementCite = { cle: string; nom: string };
/** AAAA-MM */
export type Mois = string;

export type LigneJoueur = {
  slug: string;
  pseudo: string;
  /** null : absent ou retenu, sans dire lequel. */
  nom: string | null;
  image: ImageServie | null;
  departement: DepartementCite | null;
  teams: TeamCitee[];
  jeux: JeuCite[];
  /** Tournois joués. */
  tournois: number;
};
export type AnnuaireJoueurs = {
  base: number;
  total: number;
  page: number;
  par_page: number;
  joueurs: LigneJoueur[];
  lettres: string[];
  filtres: { jeux: JeuCite[]; departements: DepartementCite[]; teams: TeamCitee[] };
};

export type LigneTeam = TeamCitee & {
  logo: ImageServie | null;
  ville: string;
  departement: DepartementCite;
  jeux: JeuCite[];
  membres: number;
  creation: Mois | null;
  /** Tournois joués. */
  tournois: number;
};
export type AnnuaireTeams = {
  base: number;
  total: number;
  page: number;
  par_page: number;
  teams: LigneTeam[];
  filtres: { jeux: JeuCite[]; villes: string[]; departements: DepartementCite[] };
};

/** Adresse déjà localisée de la page d'un joueur ou d'une team ; `undefined` tant que la page n'est pas ouverte. */
export type Adresse = (slug: string) => string | undefined;
export type Liste = { langue: Langue; chemin: string; parametres: Parametres };

export type CriteresJoueurs = {
  q?: string;
  jeu?: string;
  departement?: string;
  team?: string;
  lettre?: string;
  tri?: 'tournois';
  sens?: 'desc';
  page?: number;
};
export type CriteresTeams = {
  q?: string;
  jeu?: string;
  ville?: string;
  departement?: string;
  club?: 'affilie' | 'non-affilie';
  tri?: 'anciennete' | 'tournois';
  sens?: 'desc';
  page?: number;
};

/** Écrit la cause avant de rendre « indisponible ». Seul le chemin demandé est écrit : jamais la recherche saisie. */
function indisponible(libelle: string, chemin: string, cause: unknown): { etat: 'indisponible' } {
  const debut = `${libelle} indisponibles : ${chemin} :`;
  if (typeof cause === 'number') console.error(`${debut} statut ${cause}`);
  else console.error(debut, cause);
  return { etat: 'indisponible' };
}

/** L'annuaire des joueurs, filtré par l'API, pour le code exécuté sur le serveur. */
export async function lireAnnuaireJoueurs(
  criteres: CriteresJoueurs,
): Promise<{ etat: 'ok'; annuaire: AnnuaireJoueurs } | { etat: 'indisponible' }> {
  const chemin = '/api/v1/joueurs';
  const { page, ...filtres } = criteres;
  const client = api();
  try {
    const { data, response } = await client.GET(chemin, {
      params: { query: { ...filtres, page: page ? String(page) : undefined } },
      signal: AbortSignal.timeout(3000),
    });
    return response.status === 200 && data
      ? { etat: 'ok', annuaire: data }
      : indisponible('Joueurs', chemin, response.status);
  } catch (erreur) {
    return indisponible('Joueurs', chemin, erreur);
  }
}

/** L'annuaire des teams, filtré par l'API, pour le code exécuté sur le serveur. */
export async function lireAnnuaireTeams(
  criteres: CriteresTeams,
): Promise<{ etat: 'ok'; annuaire: AnnuaireTeams } | { etat: 'indisponible' }> {
  const chemin = '/api/v1/teams';
  const { page, ...filtres } = criteres;
  const client = api();
  try {
    const { data, response } = await client.GET(chemin, {
      params: { query: { ...filtres, page: page ? String(page) : undefined } },
      signal: AbortSignal.timeout(3000),
    });
    return response.status === 200 && data
      ? { etat: 'ok', annuaire: data }
      : indisponible('Teams', chemin, response.status);
  } catch (erreur) {
    return indisponible('Teams', chemin, erreur);
  }
}
