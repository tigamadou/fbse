import type { Traduction } from '../dictionnaire';
import type fr from './bureau.fr';

const bureau: Traduction<typeof fr> = {
  titre: 'Board and organisation',
  description: 'The executive board, committees and departmental leagues of the Benin Esports Federation.',
  federation: 'The Federation',
  filAriane: 'Breadcrumb',
  organigramme: 'Organisation chart',
  souverain: 'Supreme body',
  assemblee: 'General assembly',
  bureau: 'Executive board',
  elus: (n) => (n === 1 ? '1 elected member' : `${n} elected members`),
  mandat: (debut, fin) => `${debut}–${fin} term`,
  departements: (n) => (n === 1 ? '1 department' : `${n} departments`),
  commissions: 'Committees',
  presidence: 'Chair:',
  membres: (n) => (n === 1 ? '1 member' : `${n} members`),
  ligues: {
    titre: 'Departmental leagues',
    active: 'Active league',
    enCreation: 'League being set up',
    enCreationCourt: 'Being set up',
    correspondant: (nom) => `Contact: ${nom}`,
  },
  panne: { titre: 'Organisation unavailable', explication: 'The service is not responding. Try again shortly.' },
};

export default bureau;
