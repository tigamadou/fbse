import type { ClePage, Rubrique } from '@/config/navigation';
import type { Traduction } from '../dictionnaire';
import type habillageFr from './habillage.fr';

const pages: Record<ClePage, string> = {
  tournois: 'Tournaments',
  calendrier: 'Calendar',
  circuits: 'Circuits',
  resultats: 'Results',
  classements: 'Rankings',
  jeux: 'Games',
  joueurs: 'Players',
  teams: 'Teams',
  lieux: 'Venues',
  communautes: 'Communities',
  federation: 'About',
  bureau: 'Board',
  textes: 'Official documents',
  selections: 'National teams',
  partenaires: 'Partners',
  contact: 'Contact',
  actualites: 'News',
  'mentions-legales': 'Legal notice',
  cgu: 'Terms of use',
  confidentialite: 'Privacy',
  'protection-des-mineurs': 'Protection of minors',
  connexion: 'Log in',
  inscription: 'Create an account',
  compte: 'My account',
  recherche: 'Search',
};

const navigation: Record<ClePage, string> = { ...pages, tournois: 'Competitions', federation: 'The Federation' };

const rubriques: Record<Rubrique, string> = {
  federation: 'Federation',
  competitions: 'Competitions',
  base: 'Directory',
  actualites: 'News',
  legal: 'Legal',
};

const habillage: Traduction<typeof habillageFr> = {
  evitement: 'Skip to content',
  accueil: 'FBSE home',
  navigationPrincipale: 'Main navigation',
  menu: 'Menu',
  langue: 'Language',
  recherche: 'Search',
  connexion: 'Log in',
  inscription: 'Create an account',
  navigation,
  pages,
  rubriques,
  presentation: 'The national esports body of Benin. Headquarters: Cotonou. Entirely free service.',
  tutelle: 'Under the authority of the Ministry of Sports and Civic Engagement',
  reseaux: 'Social media',
  demo: {
    pied: { titre: 'Footer', reel: 'Real registry, no social media' },
    entete: { titre: 'Header', reel: 'Real registry', long: 'Longest labels (in English)' },
    langues: { titre: 'FR / EN', clair: 'On a light background', sombre: 'On a dark background' },
  },
};

export default habillage;
