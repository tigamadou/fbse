import type { Traduction } from '../dictionnaire';
import type erreursFr from './erreurs.fr';

const erreurs: Traduction<typeof erreursFr> = {
  introuvable: {
    titre: 'Page not found',
    message: 'This page does not exist or is no longer online.',
    accueil: 'Back to home',
  },
  erreur: {
    titre: 'Something went wrong',
    message: 'Please try again in a moment.',
    reessayer: 'Try again',
  },
};

export default erreurs;
