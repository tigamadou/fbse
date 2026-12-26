/** Forme du profil d'un joueur : contrat de la spec 3b, § 18. */
import type { ImageServie } from './images';

export type JeuCite = { slug: string; nom: string; code: string };
export type TeamCitee = { slug: string; nom: string; tag: string };
export type DepartementCite = { cle: string; nom: string };
/** AAAA-MM */
export type Mois = string;
export type RoleTenu = { role: 'joueur' | 'manager' | 'entraineur'; capitaine: boolean; jeu: JeuCite | null };
export type Periode = { entree: Mois; sortie: Mois | null };

export type FicheJoueur = {
  slug: string;
  pseudo: string;
  image: ImageServie | null;
  departement: DepartementCite | null;
  jeux: JeuCite[];
  depuis: Mois;
  teams: TeamCitee[];
  gamertags: { plateforme: string; identifiant: string }[];
  passages: (RoleTenu & Periode & { team: TeamCitee })[];
  lien: { prefixe: string; code: string };
};

/** Adresse déjà localisée d'un profil ou d'une team ; `undefined` tant que la page n'est pas ouverte : aucun lien. */
export type Adresse = (slug: string) => string | undefined;
