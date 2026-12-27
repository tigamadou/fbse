/** Contrat des pages communautés (spec 3c, § 17). Les lectures viendront avec les pages. */
import type { DepartementCite, JeuCite } from './annuaires';
import type { TournoiAnnonce, TournoiPasse } from './fiche-jeu';
import type { ImageServie } from './images';
import type { Langue } from '@/i18n/langues';

export type Page = { base: number; total: number; page: number; par_page: number };
export type Rattaches = { nombre: number; a_venir: TournoiAnnonce[]; passes: TournoiPasse[] };
export type LienCree = { prefixe: string; code: string };

export type TypeCommunaute = 'joueurs' | 'feminine' | 'scolaire';
export type LigneCommunaute = {
  slug: string;
  nom: string;
  sigle: string;
  jeux: JeuCite[];
  ville: string | null;
  departement: DepartementCite | null;
  type: TypeCommunaute;
  membres: number;
  /** Liens publiés, dans l'ordre. */
  plateformes: { service: string; nom: string }[];
  lien: LienCree;
};
export type AnnuaireCommunautes = Page & {
  membres: number;
  departements: number;
  communautes: LigneCommunaute[];
  filtres: { jeux: JeuCite[]; villes: string[]; departements: DepartementCite[] };
};
export type FicheCommunaute = Omit<LigneCommunaute, 'plateformes'> & {
  image: ImageServie | null;
  presentation: string;
  langue: Langue;
  creation: number | null;
  lieu: { slug: string; nom: string } | null;
  /** `controle` : AAAA-MM-JJ. Jamais l'adresse du groupe. */
  liens: { service: string; nom: string; precision: string; controle: string }[];
  tournois: Rattaches;
  similaires: LigneCommunaute[];
};
