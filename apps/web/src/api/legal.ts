import type { Langue } from '@/i18n/langues';
import type { Bloc } from './contenus';

export type CleLegale = 'mentions-legales' | 'cgu' | 'confidentialite' | 'protection-des-mineurs';

export type VersionLegale = {
  document: CleLegale;
  /** « 0.1 » */
  numero: string;
  /** AAAA-MM-JJ */
  mis_a_jour_le: string;
  provisoire: boolean;
  /** Langue servie */
  langue: Langue;
  introduction: string;
  /** Corps : paragraphes et listes */
  articles: { cle: string; titre: string; corps: Bloc[] }[];
};
