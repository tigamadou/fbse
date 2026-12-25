import type { Langue } from '@/i18n/langues';
import type { ImageServie } from './images';

/** `nom` : nom complet, sinon nom. Texte vide : donnée absente. `tournois` peut valoir 0. */
export type JeuResume = {
  slug: string;
  nom: string;
  code: string;
  editeur: string;
  genre: string;
  /** Langue servie du genre */
  langue: Langue;
  format: string;
  plateformes: string[];
  logo: ImageServie | null;
  tournois: number;
};

export type ListeJeux = { jeux: JeuResume[] };
