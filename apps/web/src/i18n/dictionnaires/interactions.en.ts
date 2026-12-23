import type { Traduction } from '../dictionnaire';
import type fr from './interactions.fr';

const interactions: Traduction<typeof fr> = {
  fermer: 'Close',
  demo: {
    onglets: {
      titre: 'Tabs',
      exemples: { liens: 'As links', longs: 'Long labels', panneaux: 'With panels' },
      barres: { liens: 'Tournament sections', longs: 'Detailed sections', panneaux: 'Tournament details' },
      liens: {
        presentation: 'Overview',
        participants: 'Participants',
        bracket: 'Bracket',
        calendrier: 'Schedule',
        resultats: 'Results',
      },
      longs: {
        reglement: 'Rules and conditions of participation',
        calendrier: 'Schedule of the qualifying stages',
        classement: 'Provisional national ranking',
      },
      panneaux: {
        format: {
          libelle: 'Competition format',
          texte: 'Groups of four players, then single elimination from the round of sixteen.',
        },
        infos: {
          libelle: 'Practical information',
          texte: 'Players are welcomed from 9 am in Abomey-Calavi. Each player brings a controller.',
        },
        resultats: { libelle: 'Results and rankings' },
      },
      rienAAfficher: 'Nothing to show yet.',
    },
  },
};

export default interactions;
