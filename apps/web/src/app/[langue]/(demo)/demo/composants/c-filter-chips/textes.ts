import type { Traduction } from '@/i18n/dictionnaire';

export const fr = {
  titre: 'Filtres actifs',
  exemples: { adresse: 'Lus dans l’adresse', long: 'Libellé très long', aucun: 'Sans filtre : rien n’est affiché' },
  appliquer: 'Appliquer les filtres d’exemple',
  libelles: {
    'tekken-8': 'Tekken 8',
    fc27: 'EA FC 27',
    littoral: 'Littoral',
    long: 'Troisième étape de l’Open national de Tekken 8 organisée à Abomey-Calavi pour les joueurs de l’Atlantique',
  },
};

export const en: Traduction<typeof fr> = {
  titre: 'Active filters',
  exemples: { adresse: 'Read from the address', long: 'Very long label', aucun: 'No filter: nothing is shown' },
  appliquer: 'Apply the sample filters',
  libelles: {
    'tekken-8': 'Tekken 8',
    fc27: 'EA FC 27',
    littoral: 'Littoral',
    long: 'Third stage of the Tekken 8 National Open held in Abomey-Calavi for the players of the Atlantique region',
  },
};
