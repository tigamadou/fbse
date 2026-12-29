import type { Traduction } from '../dictionnaire';
import type fr from './lieux.fr';

const accorder = (n: number, un: string, plusieurs: string) => (n === 1 ? un : plusieurs);
const compter = (un: string, plusieurs: string) => (nombre: string, n: number) =>
  `${nombre}\u00a0${accorder(n, un, plusieurs)}`;

const lieux: Traduction<typeof fr> = {
  titre: 'Venues',
  legende: 'Venue directory',
  description: 'Places to play esports in Benin, listed by the Benin Esports Federation.',
  total: compter('venue', 'venues'),
  departements: compter('department', 'departments'),
  nomTotal: (n: number) => accorder(n, 'venue', 'venues'),
  recherche: 'Venue name',
  filtres: {
    capacite: 'Capacity',
    toutesCapacites: 'Any capacity',
    auMoins: (nombre: string) => `At least ${nombre}\u00a0seats`,
    equipement: 'Equipment',
    tousEquipements: 'Any equipment',
  },
  tri: { 'tournois:desc': 'Tournaments hosted', 'nom:asc': 'Name, A to Z' },
  places: compter('seat', 'seats'),
  postes: compter('station', 'stations'),
  tournois: compter('tournament', 'tournaments'),
  homologue: 'FBSE-approved venue',
  itineraire: 'Directions',
  nouvelOnglet: '(opens in a new tab)',
  galerie: {
    titre: 'Venue photos',
    plus: (n: number) => `+\u00a0${n}\u00a0${accorder(n, 'photo', 'photos')}`,
    moins: 'Hide these photos',
  },
  specs: {
    capacite: 'Capacity',
    postes: 'Stations',
    equipements: 'Equipment',
    connexion: 'Internet',
    accessibilite: 'Accessibility',
    horaires: 'Opening hours',
    tournois: 'Tournaments hosted',
    personnes: compter('person', 'people'),
  },
  equipements: {
    pc: 'PCs',
    consoles: 'Consoles',
    'ecrans-144': '144 Hz screens',
    'sticks-arcade': 'Arcade sticks',
    videoprojecteur: 'Projector',
    scene: 'Stage',
    diffusion: 'Live streaming',
    climatisation: 'Air conditioning',
    'secours-electrique': 'Backup power',
  },
  fiche: {
    voirTout: 'See all',
    titrePage: (nom: string) => `${nom} — Venues`,
    description: (nom: string, ville: string, departement: string) =>
      `${nom}, a place to play in ${ville} (${departement}).`,
    caracteristiques: 'Features',
    aVenir: 'Current and upcoming tournaments',
    passes: 'Past tournaments',
    responsable: 'Contact person',
    organiser: 'Organise here',
    partager: 'Share this venue',
    organiserTexte: 'This venue hosts tournaments. Register yours with the federation.',
    declarer: 'Register a tournament',
    panne: { titre: 'Page unavailable', explication: 'This venue page could not be loaded.' },
  },
  aucun: 'No venue found',
  aucunPour: (recherche: string) => `No venue found for “${recherche}”`,
  vide: { titre: 'No venue yet', explication: 'The venue directory is still empty.' },
  panne: { titre: 'Directory unavailable', explication: 'The venue directory could not be loaded.' },
  demo: {
    annuaire: { liste: 'Six venues', vide: 'Empty list' },
    entete: {
      titre: 'Venue header',
      complet: 'Approved, with coordinates',
      sobre: 'Long name, no coordinates',
      partager: 'Share',
    },
    galerie: {
      titre: 'Venue gallery',
      une: 'One photo',
      deux: 'Two photos',
      trois: 'Three photos',
      quatre: 'Four photos',
      douze: 'Twelve photos',
      photo: (rang: number) => `Fictional photo ${rang}`,
    },
    specs: {
      titre: 'Venue features',
      complet: 'All filled in',
      court: 'Two rows only',
      long: '160-character texts',
      langue: 'Untranslated input',
    },
    contact: { titre: 'Venue contact', complet: 'Complete', telephone: 'Phone only', long: 'Very long email' },
  },
};

export default lieux;
