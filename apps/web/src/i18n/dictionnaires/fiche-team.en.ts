import type { Traduction } from '../dictionnaire';
import type fr from './fiche-team.fr';

const ficheTeam: Traduction<typeof fr> = {
  blocs: { effectif: 'Current roster', historique: 'Player history' },
  jeux: 'Games',
  club: (nom) => `Affiliated club: ${nom}`,
  creee: (mois) => `Founded ${mois}`,
  depuis: (mois) => `Since ${mois}`,
  membres: (total, n, caches, k) => {
    const base = `${total} ${n > 1 ? 'members' : 'member'}`;
    if (k === 0) return base;
    if (k >= n) return n > 1 ? `${base}, none of them shown` : `${base}, not shown`;
    return `${base}, ${caches} not shown`;
  },
  absents: (ecrit, n) => `${ecrit} ${n > 1 ? 'people are' : 'person is'} not listed in this history.`,
  joueur: 'Player',
  legende: 'Player history',
};

export default ficheTeam;
