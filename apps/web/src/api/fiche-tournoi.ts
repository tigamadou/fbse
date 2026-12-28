import type { DepartementCite, JeuCite, TeamCitee } from './annuaires';
import type { ImageServie } from './images';
import type { Langue } from '@/i18n/langues';

export type Page = { base: number; total: number; page: number; par_page: number };
export type StatutTournoi = 'a-venir' | 'en-cours' | 'termine' | 'annule';
export type LabelTournoi = 'officiel' | 'homologue' | 'communautaire';
export type CategorieTournoi = 'open' | 'feminin' | 'jeunes' | 'veterans';
export type FormatEpreuve = { participants: 'joueurs' | 'teams'; titulaires: number | null };

/** La fiche d'un tournoi. Une date : AAAA-MM-JJ ; un texte absent : chaîne vide. */
export type FicheTournoi = {
  slug: string;
  nom: string;
  langue: Langue;
  debut: string;
  fin: string;
  statut: StatutTournoi;
  label: LabelTournoi;
  categorie: CategorieTournoi;
  en_ligne: boolean;
  lieu: string;
  departement: DepartementCite | null;
  inscrits: number;
  /** Seulement tant qu'elle est à venir. */
  ouverture: string | null;
  /** HH:MM, heure du Bénin. */
  heure: string | null;
  jeux: (JeuCite & FormatEpreuve & { places: number | null; inscrits: number })[];
  image: ImageServie | null;
  /** null : FBSE ; slug et nom vides : communauté non publiée, rien à montrer. */
  organisateur: { slug: string; nom: string } | null;
  /** null aussi si le lieu n'est pas publié : « lieu » garde nom et ville. */
  lieu_accueil: {
    slug: string;
    nom: string;
    ville: string;
    adresse: string;
    latitude: number | null;
    longitude: number | null;
  } | null;
  presentation: string;
  deroule: { titre: string; phrase: string; horaire: string }[];
  reglement: {
    points: string[];
    document: { format: 'PDF' | 'XLSX'; taille: number; langue_fichier: Langue; adresse: string } | null;
  };
  accueil: string;
  materiel: string;
  spectateurs: string;
  age_minimum: number;
  /** Francs CFA ; 0 : gratuite. */
  participation: number;
  /** ISO 8601 avec fuseau. */
  cloture: string | null;
  annulation: string;
  /** Code vide : aucun lien. */
  lien: { prefixe: string; code: string };
};

export type Epreuve = FicheTournoi['jeux'][number];

/** `base` : inscrits ; `total` : affichables. */
export type ParticipantsTournoi = Page & {
  jeu: string;
  format: FormatEpreuve;
  non_affiches: number;
  joueurs: {
    slug: string;
    pseudo: string;
    nom: string | null;
    image: ImageServie | null;
    departement: DepartementCite | null;
    teams: TeamCitee[];
  }[];
  teams: (TeamCitee & {
    logo: ImageServie | null;
    alignes: { slug: string; pseudo: string; nom: string | null }[];
  })[];
};
