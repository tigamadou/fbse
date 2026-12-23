import type { Langue } from '@/i18n/langues';

/** Adresse de la fiche d'un article : aucune tant que la fiche n'est pas livrée, donc aucun lien vers elle. */
export const adresseArticle: (langue: Langue, slug: string) => string | undefined = () => undefined;
