import type { Traduction } from '../dictionnaire';
import type fr from './jeux.fr';

const jeux: Traduction<typeof fr> = {
  titre: 'Official games',
  introduction:
    'Titles recognised by the federation for official competitions, national rankings and the national team.',
  filAriane: { nom: 'Breadcrumb', accueil: 'Home', page: 'Games' },
  liste: 'List of games',
  officiel: 'Official',
  caracteristiques: 'Format and platforms',
  tournoi: 'tournament',
  tournois: 'tournaments',
  joueur: 'player',
  joueurs: 'players',
  vide: {
    titre: 'No official game yet.',
    explication: 'The federation will list the titles it recognises here.',
  },
  panne: { titre: 'Games unavailable', explication: 'The service is not responding. Try again shortly.' },
  meta: {
    titre: 'Official games',
    description: 'The esports games recognised by the Benin Esports Federation.',
  },
};

export default jeux;
