import type { Traduction } from '../dictionnaire';
import type fr from './federation.fr';

const federation: Traduction<typeof fr> = {
  nom: 'The Federation',
  filAriane: 'Breadcrumb',
  accueil: 'Home',
  titre: 'Beninese Esports Federation',
  sousTitre: { debut: 'National esports governing body · ', suite: 'founded in 2024 · Cotonou' },
  mission: {
    titre: 'Mission and purpose',
    phrase: 'To organise, regulate and develop competitive video gaming in Benin, in a safe, free setting open to all.',
    texte:
      'The FBSE awards the official label to competitions, keeps the national register of players, teams and venues, draws up the national rankings and selects the squads that represent the country abroad. It protects underage players and the integrity of competitions.',
    citation:
      '“Beninese esports already existed in every internet café. Our role is to give it a memory, rules and an international horizon.”',
    auteur: 'President of the FBSE, founding general assembly',
  },
  dates: 'History and key dates',
  chiffres: {
    titre: 'The federation in figures',
    libelles: {
      joueurs: 'listed players',
      teams: 'teams',
      tournois: 'tournaments held',
      departements: 'departments',
      lieux: 'partner venues',
    },
  },
  affiliation: {
    titre: 'International affiliation',
    noms: { mondiale: 'IESF', africaine: 'African confederation' },
    texte:
      'A member of the International Esports Federation and of the African confederation, the FBSE enters Beninese national teams in continental and world competitions.',
  },
  tutelle: {
    titre: 'Ministerial oversight',
    nom: 'Ministry of Sports and Civic Engagement',
    texte:
      'A national sports federation under the oversight of the Ministry of Sports and Civic Engagement, which approves its statutes and supports its official competitions.',
  },
  implantation: {
    titre: 'Where we are',
    phrase: (couverts: number, actives: number) => {
      const debut = couverts === 12 ? 'Present in all 12 departments' : `Present in ${couverts} of the 12 departments`;
      if (actives === 0) return `${debut}.`;
      return `${debut}, ${actives} of which ${actives === 1 ? 'has' : 'have'} an active departmental league.`;
    },
  },
  liens: {
    rubrique: 'In this section',
    bureau: 'Board and organisation',
    textes: 'Official documents',
    affiliation: 'Affiliation and oversight',
    selections: 'National teams',
    partenaires: 'Partners',
    contact: 'Contact',
  },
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
