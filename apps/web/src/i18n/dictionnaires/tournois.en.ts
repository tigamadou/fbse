import type { Traduction } from '../dictionnaire';
import type fr from './tournois.fr';

const accorder = (n: number, un: string, plusieurs: string) => (n === 1 ? un : plusieurs);

const tournois: Traduction<typeof fr> = {
  titre: 'Tournaments',
  legende: 'Tournament directory',
  description: 'Esports tournaments in Benin, from the Benin Esports Federation.',
  total: (nombre: string, n: number) => `${nombre}\u00a0${accorder(n, 'tournament', 'tournaments')}`,
  nomTotal: (n: number) => accorder(n, 'tournament', 'tournaments'),
  recherche: 'Search a tournament or a venue…',
  rechercheCourte: 'Search',
  filtres: {
    statut: 'Status',
    tousStatuts: 'Ongoing and upcoming',
    label: 'Label',
    tousLabels: 'All labels',
    categorie: 'Category',
    toutesCategories: 'All categories',
    periode: 'Period',
    toutesPeriodes: 'Any time',
  },
  labels: { officiel: 'FBSE official', homologue: 'FBSE-approved', communautaire: 'Community' },
  categories: { open: 'Open', feminin: 'Women', jeunes: 'Youth', veterans: 'Veterans' },
  periodes: { '30-jours': '30 days', '3-mois': '3 months', saison: 'Current season' },
  tri: { date: 'Date', participants: 'Participants', nom: 'Name' },
  enLigne: 'Online',
  jeux: { titre: 'Filter by game', retirer: '(selected, remove)' },
  ligne: {
    autres: (n: number) => `+\u00a0${n}`,
    au: (date: string) => `to ${date}`,
    duel: '1v1',
    teams: 'Teams',
    formats: 'Several formats',
    teamsDe: (n: number) => `Teams of ${n}`,
    inscrits: (nombre: string) => `${nombre}\u00a0registered`,
    surPlaces: (nombre: string, places: string) => `${nombre}\u00a0/\u00a0${places}\u00a0registered`,
    places: (nombre: string, n: number) => `${nombre}\u00a0${accorder(n, 'spot', 'spots')}`,
    ouverture: (date: string) => `opens ${date}`,
  },
  aucun: {
    titre: 'No tournament matches these filters',
    explication: 'Try a longer period, remove a game or change the status.',
  },
  aucunPour: (recherche: string) => `No tournament found for “${recherche}”`,
  effacerFiltres: 'Clear filters',
  aVenirVide: {
    titre: 'No ongoing or upcoming tournament',
    explication: 'Finished tournaments are still available.',
    action: 'See finished tournaments',
  },
  vide: { titre: 'No tournament yet', explication: 'No tournament has been announced.' },
  panne: { titre: 'Directory unavailable', explication: 'The tournament directory could not be loaded.' },
  demo: {
    jeux: {
      titre: 'Game filter',
      exemple: 'Game chips, filters and sorting',
      nomLong: 'The Chronicles of the Ancient Kingdoms, champions edition',
    },
    annuaire: { titre: 'Tournament directory', exemple: 'Statuses, labels and edge cases', vide: 'With no tournament' },
  },
};

export default tournois;
