import type { Traduction } from '../dictionnaire';
import type fr from './fiche-joueur.fr';

const ficheJoueur: Traduction<typeof fr> = {
  blocs: { teams: 'Teams', gamertags: 'Gamertags', partage: 'Share this profile' },
  equipes: 'Current teams',
  jeux: 'Games',
  depuisBase: (mois) => `In the database since ${mois}`,
  roles: { joueur: 'Player', manager: 'Manager', entraineur: 'Coach', capitaine: 'captain' },
  colonnes: { team: 'Team', role: 'Role', entree: 'Joined', sortie: 'Left' },
  actuel: 'Current',
  legende: 'Team history',
};

export default ficheJoueur;
