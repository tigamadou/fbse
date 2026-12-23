import type { Traduction } from '../dictionnaire';
import type fr from './carrousel.fr';

const carrousel: Traduction<typeof fr> = {
  region: 'Federation highlights',
  roledescription: 'carousel',
  diapositive: 'article',
  titre: 'Benin Esports Federation',
  lire: 'Read the article',
  toutes: 'All news',
  precedent: 'Previous article',
  suivant: 'Next article',
  pause: 'Pause',
  reprendre: 'Resume scrolling',
  position: '{rang} of {total}',
  annonce: '{position}: {titre}',
  presentation: {
    surtitre: 'National sports federation · Republic of Benin',
    texte:
      'The official body for esports in Benin: competitions, rankings and every player’s record, across all 12 departments.',
    texteCourt: 'The official body for esports in Benin, across all 12 departments.',
    voirCompetitions: 'See competitions',
    explorerBase: 'Explore the database',
  },
  demo: {
    titre: 'Home carousel',
    choix: 'Cases shown',
    cas: {
      cinq: 'Five articles',
      un: 'One article',
      aucun: 'No article',
      'sans-photo': 'No photo',
      longs: 'Long texts',
      'sans-lien': 'No link',
    },
  },
};

export default carrousel;
