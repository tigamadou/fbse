import type { Traduction } from '@/i18n/dictionnaire';

export const fr = {
  titre: 'Champ de recherche',
  exemples: { filtre: 'Recherche combinée à un filtre', long: 'Texte très long' },
  libelleLong: 'Rechercher un article, un communiqué ou une décision de la fédération et de ses associations membres',
};

export const en: Traduction<typeof fr> = {
  titre: 'Search box',
  exemples: { filtre: 'Search combined with a filter', long: 'Very long text' },
  libelleLong: 'Search for an article, a statement or a decision of the federation and its member associations',
};
