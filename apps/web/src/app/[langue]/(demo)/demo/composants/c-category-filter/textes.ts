import type { Traduction } from '@/i18n/dictionnaire';

export const fr = {
  titre: 'Filtre par catégorie',
  exemples: { adresse: 'Filtre lu dans l’adresse', long: 'Texte très long' },
  libelle: 'Catégories',
  libelleLong: 'Catégories au nom très long',
  longs: ['Compétitions officielles et communautaires', 'Communiqués de la fédération et de ses associations'],
};

export const en: Traduction<typeof fr> = {
  titre: 'Category filter',
  exemples: { adresse: 'Filter read from the address', long: 'Very long text' },
  libelle: 'Categories',
  libelleLong: 'Categories with very long names',
  longs: ['Official and community competitions', 'Statements from the federation and its member associations'],
};
