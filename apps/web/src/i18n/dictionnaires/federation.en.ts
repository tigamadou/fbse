import type { Traduction } from '../dictionnaire';
import type fr from './federation.fr';

const federation: Traduction<typeof fr> = {
  departements: { active: 'Active league', 'en-creation': 'Being set up', sans: 'No league' },
  demo: {
    departements: {
      titre: 'Departments',
      neuf: 'Nine active and three being set up',
      trois: 'Only three leagues',
    },
    frise: {
      titre: 'Key dates timeline',
      six: 'Six dates',
      une: 'A single date',
      long: 'Long title',
      dates: {
        fondation: { titre: 'Founding', texte: 'Constituent assembly in Cotonou, statutes filed.' },
        agrement: { titre: 'Ministerial approval', texte: 'Recognition as a national sports federation.' },
        assemblee: {
          titre: 'First elective general assembly',
          texte: 'Election of the executive board for 2025–2029.',
        },
        affiliation: {
          titre: 'International affiliation',
          texte: 'Admission to IESF and to the African confederation.',
        },
        championnat: { titre: 'First national championship', texte: 'Tekken and EA FC finals at the Sports Palace.' },
        reglement: { titre: '2027 competition rules', texte: 'Formats harmonised across all official titles.' },
      },
      titreLong: 'Harmonisation of the competition rules of every official discipline and regional league',
    },
  },
};

export default federation;
