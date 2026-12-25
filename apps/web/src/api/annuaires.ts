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
  image: ImageServie | null;
  departement: DepartementCite | null;
  teams: TeamCitee[];
  jeux: JeuCite[];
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
