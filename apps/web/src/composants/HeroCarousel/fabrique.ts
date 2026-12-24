import type { ArticleResume } from '@/api/contenus';

/** Pour les tests : un article en vedette, dont la photo a une adresse propre. */
export function article(numero: number, surcharges: Partial<ArticleResume> = {}): ArticleResume {
  return {
    slug: `article-${numero}`,
    categorie: 'competition',
    titre: `Titre ${numero}`,
    chapo: `Chapô ${numero}`,
    langue: 'fr',
    publie_le: '2026-10-09T23:30:00Z',
    minutes: 3,
    image: {
      adresse: `/photo-${numero}.webp`,
      largeur: 1200,
      hauteur: 675,
      partage: `/photo-${numero}.jpg`,
      declinaisons: [],
    },
    ...surcharges,
  };
}

export const articles = (nombre: number) => Array.from({ length: nombre }, (_, i) => article(i + 1));
