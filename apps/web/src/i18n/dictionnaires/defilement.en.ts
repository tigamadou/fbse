import type { Traduction } from '../dictionnaire';
import type fr from './defilement.fr';

const defilement: Traduction<typeof fr> = {
  pause: 'Pause automatic scrolling',
  reprendre: 'Resume automatic scrolling',
  demo: {
    titre: 'Pause button',
    clair: 'On a light background',
    sombre: 'On a dark background',
    precedent: 'Previous',
    suivant: 'Next',
    image: (n, total) => `Image ${n} of ${total}`,
  },
};

export default defilement;
