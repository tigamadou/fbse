import type { Traduction } from '../dictionnaire';
import type fr from './coverflow.fr';

const coverflow: Traduction<typeof fr> = {
  surtitre: 'Official FBSE games',
  titre: 'The official games',
  liste: 'Official games',
  choix: 'Choose a game',
  precedent: 'Previous game',
  suivant: 'Next game',
  pause: 'Pause the scrolling',
  reprendre: 'Restart the scrolling',
  carrousel: 'carousel',
  diapositive: 'slide',
  afficher: (nom) => `Show ${nom}`,
  voirPage: (nom) => `Open the ${nom} page`,
  position: (nom, i, n) => `${nom}, ${i} of ${n}`,
  demo: {
    titre: 'Games in perspective',
    six: 'Six games with images',
    sansImage: 'Six games without images',
    deux: 'Two games',
    un: 'A single game',
    longs: 'Long names',
  },
};

export default coverflow;
