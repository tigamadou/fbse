import type { Categorie } from '@/api/contenus';

const categories = {
  competition: 'Competition',
  institution: 'Institution',
  selection: 'National team',
  communaute: 'Community',
} satisfies Record<Categorie, string>;

export default categories;
