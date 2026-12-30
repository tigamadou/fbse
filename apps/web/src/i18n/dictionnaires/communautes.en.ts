import type { Traduction } from '../dictionnaire';
import type fr from './communautes.fr';

const accorder = (v: string, n: number, un: string, plusieurs: string) => `${v}\u00a0${n !== 1 ? plusieurs : un}`;

const communautes: Traduction<typeof fr> = {
  titre: 'Communities',
  filAriane: 'Breadcrumb',
  accueil: 'Home',
  introduction: 'Find a group near you to play, improve and follow tournaments.',
  referencer: 'List my community',
  description: 'Esports communities in Benin, and how to join them.',
  totaux: {
    communautes: (v, n) => accorder(v, n, 'community', 'communities'),
    membres: (v, n) => accorder(v, n, 'declared member', 'declared members'),
    departements: (v, n) => accorder(v, n, 'department', 'departments'),
  },
  recherche: 'Name or acronym',
  filtres: {
    jeu: 'Game',
    tousJeux: 'All games',
    ville: 'City',
    toutesVilles: 'All cities',
    departement: 'Department',
    tousDepartements: 'All departments',
    type: 'Type',
    tousTypes: 'All types',
  },
  types: { joueurs: 'Players', feminine: 'Women’s', scolaire: 'School and university' },
  communauteDe: {
    joueurs: 'Players’ community',
    feminine: 'Women’s community',
    scolaire: 'School and university community',
  },
  qualificatif: { joueurs: '', feminine: 'women’s', scolaire: 'school' },
  tri: { 'membres:desc': 'Members', 'nom:asc': 'Name, A to Z' },
  resultats: (v, n) => accorder(v, n, 'result', 'results'),
  nomTotal: (n) => (n !== 1 ? 'communities' : 'community'),
  aucun: 'No community found',
  aucunPour: (q) => `No community found for “${q}”`,
  vide: { titre: 'No community yet', explication: 'The community directory is still empty.' },
  panne: { titre: 'Directory unavailable', explication: 'The community directory could not be loaded.' },
  panneFiche: { titre: 'Page unavailable', explication: 'This community page could not be loaded.' },
  titrePage: (nom) => `${nom} — Communities`,
  descriptionFiche: (nom) => `The ${nom} community at the Benin Esports Federation.`,
  multiJeux: 'Multi-game',
  nationale: 'Nationwide',
  membres: (v, n) => accorder(v, n, 'member', 'members'),
  voirFiche: 'View profile',
  rejoindre: (plateforme) => `Join · ${plateforme}`,
  nouvelOnglet: '(opens in a new tab)',
  qr: {
    ouvrir: (nom) => `Show the QR code for ${nom}`,
    fermer: 'Close',
    consigne: (plateforme) => `Scan to join the ${plateforme} group`,
    image: (adresse) => `QR code to ${adresse}`,
  },
  blocs: {
    voirTout: 'See all',
    rejoindre: 'Join the community',
    aVenir: 'Current and upcoming tournaments',
    passes: 'Past tournaments',
    similaires: 'Similar communities',
  },
  liensVerifies: (date) => `Links checked by FBSE · last check on ${date}`,
  avertissement: 'These groups are run by the community, not by FBSE. Your number or profile may be visible there.',
  signaler: 'Report a link',
  lieuHabituel: 'Usual venue',
  chiffres: {
    membres: 'Declared members',
    tournois: 'Tournaments organised',
    plateformes: 'Active platforms',
    creation: 'Year founded',
  },
  annonces: 'as stated by the community',
  demo: {
    annuaire: {
      titre: 'Community directory',
      cas: 'Five cards: complete, nationwide, women’s, no published link, long name',
      nomLong: 'Fictional community of fighting game players from the coastal region of Benin',
    },
    jonction: {
      titre: 'Links to join',
      titrePartage: 'Les Tisserins',
      cas: { complet: 'Three links', long: 'Six platforms, long notes', sansLien: 'No published link' },
      precision: 'Approved by an admin',
      precisionLongue: 'Introduce yourself when you arrive: a fictional admin approves each request.',
    },
    enTete: {
      titre: 'Community header',
      cas: {
        complet: 'Complete community',
        image: 'With an image',
        minimal: 'Nationwide, no link or figures',
        long: 'Long texts',
      },
      presentation:
        'Fictional community of fighting game players from Cotonou. Practice sessions every Wednesday, a monthly tournament and help for beginners.',
      lieu: 'Fictional Littoral venue',
    },
  },
};

export default communautes;
