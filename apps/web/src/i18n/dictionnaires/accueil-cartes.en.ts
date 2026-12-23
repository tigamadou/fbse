import type { Traduction } from '../dictionnaire';
import type fr from './accueil-cartes.fr';

const accueilCartes: Traduction<typeof fr> = {
  demo: {
    actualite: {
      titre: 'News card',
      accueil: 'Home page',
      liste: 'List',
      ligne: 'In a row on mobile',
      liee: 'Related article',
      sansImage: 'Without image',
      nonTraduit: 'Untranslated text',
      longs: 'Very long title',
      article: 'The national team unveiled ahead of the African championships',
      chapo: 'Eight players will wear the national colours, after three months of qualifiers across the departments.',
    },
  },
};

export default accueilCartes;
