import type { Traduction } from '../dictionnaire';
import type fr from './annuaires.fr';

const accorder = (n: number, un: string, plusieurs: string) => (n === 1 ? un : plusieurs);

const annuaires: Traduction<typeof fr> = {
  recherche: { joueurs: 'Nickname', teams: 'Name or tag', bouton: 'Search' },
  filtres: {
    titre: 'Filters',
    appliquer: 'Apply',
    fermer: 'Close',
    immediat: 'Each choice applies immediately.',
    jeu: 'Game',
    tousJeux: 'All games',
    departement: 'Department',
    tousDepartements: 'All departments',
    team: 'Team',
    toutesTeams: 'All teams',
    ville: 'City',
    toutesVilles: 'All cities',
    club: 'Affiliated club',
    tousClubs: 'Affiliated club: all',
    affilie: 'Affiliated to a club',
    nonAffilie: 'No club',
  },
  tri: {
    titre: 'Sort by',
    bouton: (valeur: string) => `Sort: ${valeur}`,
    joueurs: { 'pseudo:asc': 'Nickname, A to Z', 'pseudo:desc': 'Nickname, Z to A' },
    teams: {
      'nom:asc': 'Name, A to Z',
      'nom:desc': 'Name, Z to A',
      'anciennete:asc': 'Oldest first',
      'anciennete:desc': 'Newest first',
    },
  },
  vue: { titre: 'Layout', tableau: 'Table', cartes: 'Cards' },
  index: {
    titre: 'Alphabetical index',
    autres: 'Other characters',
    retirer: (lettre: string) => `Remove letter ${lettre}`,
    puce: (lettre: string) => `Letter ${lettre}`,
  },
  colonnes: {
    pseudo: 'Nickname',
    departement: 'Department',
    team: 'Team',
    jeux: 'Games',
    tag: 'Tag',
    nom: 'Name',
    ville: 'City',
    membres: 'Members',
    creation: 'Founded',
  },
  absent: { team: 'No team', departement: 'Unknown department', jeux: 'No game', creation: 'Unknown date' },
  effacer: 'Clear all',
  resultats: (nombre: string, n: number) => `${nombre}\u00a0${accorder(n, 'result', 'results')}`,
  joueurs: {
    titre: 'Players',
    legende: 'Player directory',
    nomTotal: (n: number) => accorder(n, 'player', 'players'),
    total: (nombre: string, n: number) => `${nombre}\u00a0${accorder(n, 'player listed', 'players listed')}`,
    aucun: 'No player found',
    aucunPour: (recherche: string) => `No player found for “${recherche}”`,
    vide: { titre: 'No player yet', explication: 'The player directory is still empty.' },
    panne: { titre: 'Directory unavailable', explication: 'The player directory could not be loaded.' },
    description: 'Esports players in Benin, listed by the Benin Esports Federation.',
  },
  teams: {
    titre: 'Teams',
    legende: 'Team directory',
    nomTotal: (n: number) => accorder(n, 'team', 'teams'),
    total: (nombre: string, n: number) => `${nombre}\u00a0${accorder(n, 'team listed', 'teams listed')}`,
    aucun: 'No team found',
    aucunPour: (recherche: string) => `No team found for “${recherche}”`,
    vide: { titre: 'No team yet', explication: 'The team directory is still empty.' },
    panne: { titre: 'Directory unavailable', explication: 'The team directory could not be loaded.' },
    description: 'Esports teams in Benin, listed by the Benin Esports Federation.',
  },
  demo: {
    vue: { titre: 'View switch', exemple: 'Table by default', aide: 'The switch is visible from 768 px.' },
    index: { titre: 'Alphabetical index', exemple: 'Some letters without results' },
    filtres: {
      titre: 'Directory filters',
      exemple: 'Search, filters and sorting',
      combat: 'Fighting game',
      football: 'Football game',
      teamLongue: '[GNPN] The Keepers of the Nights of Porto-Novo and of the valley',
    },
  },
};

export default annuaires;
