/** Forme de la fiche d'une team : contrat de la spec 3b, § 18. */
import type { DepartementCite, JeuCite, Mois, Periode, RoleTenu, TeamCitee } from './fiche-joueur';
import type { ImageServie } from './images';

export type JoueurCite = { slug: string; pseudo: string; image: ImageServie | null };

export type FicheTeam = TeamCitee & {
  logo: ImageServie | null;
  ville: string;
  departement: DepartementCite;
  jeux: JeuCite[];
  creation: Mois | null;
  club: { nom: string; sigle: string } | null;
  /** Personnes de l'effectif actuel, puis celles retenues. */
  membres: number;
  non_affiches: number;
  effectif: { joueur: JoueurCite; roles: RoleTenu[]; depuis: Mois }[];
  passages: (RoleTenu & Periode & { joueur: JoueurCite })[];
  /** Personnes, jamais des passages. */
  absents_historique: number;
  lien: { prefixe: string; code: string };
};
