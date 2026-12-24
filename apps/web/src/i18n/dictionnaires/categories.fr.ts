import type { Categorie } from '@/api/contenus';

const categories = {
  competition: 'Compétition',
  institution: 'Institution',
  selection: 'Sélection nationale',
  communaute: 'Communauté',
} satisfies Record<Categorie, string>;

export default categories;
