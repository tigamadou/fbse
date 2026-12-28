import type { Langue } from '@/i18n/langues';
import type { DepartementCite, JeuCite } from './annuaires';

export type Page = { base: number; total: number; page: number; par_page: number };
export type StatutTournoi = 'a-venir' | 'en-cours' | 'termine' | 'annule';
export type LabelTournoi = 'officiel' | 'homologue' | 'communautaire';
export type CategorieTournoi = 'open' | 'feminin' | 'jeunes' | 'veterans';
export type FormatEpreuve = { participants: 'joueurs' | 'teams'; titulaires: number | null };

/** GET /api/v1/tournois */
export type AnnuaireTournois = Page & {
  tournois: LigneTournoi[];
  filtres: {
    jeux: JeuCite[];
    departements: DepartementCite[];
    /** `lieu`, `communaute` : ceux appliqués */
    lieu: { slug: string; nom: string } | null;
    communaute: { slug: string; nom: string } | null;
  };
};

export type LigneTournoi = {
  slug: string;
  nom: string;
  langue: Langue;
  /** AAAA-MM-JJ */
  debut: string;
  fin: string;
  statut: StatutTournoi;
  label: LabelTournoi;
  categorie: CategorieTournoi;
  jeux: JeuCite[];
  /** null : épreuves de formats différents */
  format: FormatEpreuve | null;
  en_ligne: boolean;
  lieu: string;
  departement: DepartementCite | null;
  inscrits: number;
  /** null : sans limite, ou plusieurs jeux */
  places: number | null;
  /** Seulement tant qu'elle est à venir */
  ouverture: string | null;
};
