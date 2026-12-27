import type { Langue } from '@/i18n/langues';
import type { DepartementCite } from './annuaires';
import type { TournoiAnnonce, TournoiPasse } from './fiche-jeu';
import type { ImageServie } from './images';

// Contrat du § 17 de la spec 3c, écrit à la main jusqu'aux lectures des pages lieux.

export type Page = { base: number; total: number; page: number; par_page: number };
export type Rattaches = { nombre: number; a_venir: TournoiAnnonce[]; passes: TournoiPasse[] };
export type LienCree = { prefixe: string; code: string };

export type LigneLieu = {
  slug: string;
  nom: string;
  ville: string;
  departement: DepartementCite;
  capacite: number | null;
  postes: number | null;
  tournois: number;
  photo: PhotoDeLieu | null;
};
export type PhotoDeLieu = { image: ImageServie; description: string; langue: Langue };

export type AnnuaireLieux = Page & {
  /** Départements couverts, sans filtre. */
  departements: number;
  lieux: LigneLieu[];
  filtres: { departements: DepartementCite[]; villes: string[]; equipements: string[] };
};

/** Textes absents : chaîne vide. `langue` : celle servie pour tous les textes. */
export type FicheLieu = Omit<LigneLieu, 'tournois' | 'photo'> & {
  adresse: string;
  latitude: number | null;
  longitude: number | null;
  homologue: boolean;
  detail_postes: string;
  equipements: string[];
  precision_equipements: string;
  connexion: string;
  accessibilite: string;
  horaires: string;
  langue: Langue;
  photos: PhotoDeLieu[];
  responsable: { nom: string; telephone: string; courriel: string } | null;
  accueille_tournois: boolean;
  tournois: Rattaches;
  lien: LienCree;
};

export type Responsable = NonNullable<FicheLieu['responsable']>;
