import type { Traduction } from '../dictionnaire';
import type fr from './cartes.fr';

const cartes: Traduction<typeof fr> = {
  statuts: {
    'a-venir': 'Upcoming',
    'inscriptions-ouvertes': 'Registration open',
    'en-cours': 'In progress',
    'en-direct': 'Live',
    termine: 'Finished',
    annule: 'Cancelled',
  },
  officiel: 'FBSE official',
  communautaire: 'Community',
  demo: {
    label: {
      titre: 'Label',
      encadre: 'Framed',
      dense: 'Dense, in a list',
    },
    statut: {
      titre: 'Status',
      teintes: 'Tinted',
      surPhoto: 'On a photo',
      etroit: 'Long label in a narrow container',
    },
  },
};

export default cartes;
