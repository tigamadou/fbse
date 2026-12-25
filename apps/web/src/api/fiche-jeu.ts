import type { Langue } from '@/i18n/langues';
import type { ImageServie } from './images';

export type TournoiPasse = { slug: string; nom: string; langue: Langue; debut: string; fin: string }; // AAAA-MM-JJ
export type TournoiAnnonce = TournoiPasse & { lieu: string; statut: 'en-cours' | 'a-venir' };

export type FicheJeu = {
  slug: string;
  nom: string;
  code: string;
  actif: boolean;
  editeur: string;
  genre: string;
  presentation: string;
  /** Langue servie du genre et de la présentation, ensemble. */
  langue: Langue;
  format: string;
  plateformes: string[];
  pegi: 3 | 7 | 12 | 16 | 18 | null;
  logo: ImageServie | null;
  banniere: ImageServie | null;
  /** Aperçu de partage. */
  image: ImageServie | null;
  reglement: { format: 'PDF' | 'XLSX'; taille: number; langue_fichier: Langue; adresse: string } | null;
  /** Code vide : aucun lien. */
  lien: { prefixe: string; code: string };
  chiffres: { tournois: number; communautes: number };
  a_venir: TournoiAnnonce[];
  passes: TournoiPasse[];
  communautes: { slug: string; nom: string; membres: number }[];
};
