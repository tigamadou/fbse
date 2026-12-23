import type { Traduction } from '../dictionnaire';
import type fr from './interactions.fr';

const interactions: Traduction<typeof fr> = {
  fermer: 'Close',
  demo: {
    dialogue: {
      titre: 'Dialog',
      exemples: { court: 'Short content', long: 'Long content', titreLong: 'Long title, no subtitle' },
      court: {
        declencheur: 'Share',
        titre: 'Share this tournament',
        sousTitre: 'Tekken 8 National Open — Stage 3',
        texte: 'Send the tournament link to your teammates.',
        lien: 'See the components',
        bouton: 'Copy the link',
      },
      long: {
        declencheur: 'Read the rules',
        titre: 'Rules',
        sousTitre: 'Tekken 8 National Open',
        paragraphe: 'Every player arrives at the stated time and abides by the referees’ decisions.',
        lien: 'End of the rules, see the components',
      },
      titreLong: {
        declencheur: 'View the invitation',
        titre: 'Invitation to the third stage of the Tekken 8 National Open held in Abomey-Calavi',
        texte: 'Please report to the front desk with an identity document.',
      },
      page: 'This paragraph lengthens the page, to check that it stays still behind the open dialog.',
    },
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
