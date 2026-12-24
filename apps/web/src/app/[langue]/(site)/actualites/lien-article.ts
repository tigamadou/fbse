import { adresseDisponible } from '@/config/disponibilite';
import type { Langue } from '@/i18n/langues';

/** Adresse de la fiche d'un article. */
export const adresseArticle = (langue: Langue, slug: string): string | undefined =>
  adresseDisponible('actualites', langue, slug);
