import type { Traduction } from '../dictionnaire';
import type erreursFr from './erreurs.fr';

const erreurs: Traduction<typeof erreursFr> = {
  introuvable: {
    titre: 'Page not found',
    message: 'Check the address, or start again from one of these pages.',
    accueil: 'Back to home',
    code: 'Error 404',
    grandTitre: 'This page does not exist or has been moved',
    navigation: 'Useful pages',
    raccourcis: {
      tournois: 'Competitions',
      joueurs: 'Players',
      communautes: 'Communities',
      federation: 'The Federation',
      actualites: 'News',
      selections: 'National teams',
      contact: 'Contact',
    },
  },
  erreur: {
    titre: 'Something went wrong',
    message: 'Please try again in a moment.',
    reessayer: 'Try again',
  },
  indisponible: {
    titre: 'Page temporarily unavailable',
    cause: 'This content could not be loaded',
    explication: 'The service is not responding. Please try again in a moment.',
  },
};

export default erreurs;
