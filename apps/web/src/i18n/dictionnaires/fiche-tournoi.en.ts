import type { Traduction } from '../dictionnaire';
import type fr from './fiche-tournoi.fr';

const ficheTournoi: Traduction<typeof fr> = {
  filAriane: 'Breadcrumb',
  accueil: 'Home',
  annuaire: 'Tournaments',
  competitions: 'Competitions',
  titrePage: (nom) => `${nom} — Tournaments`,
  description: (nom) => `The ${nom} tournament of the Benin Esports Federation.`,
  onglets: { nom: 'Tournament sections', presentation: 'Overview', participants: 'Participants' },
  blocs: {
    presentation: 'Overview',
    deroule: 'Schedule',
    reglement: 'Rules',
    informations: 'Practical information',
    partager: 'Share the tournament',
  },
  entete: {
    jeu: 'Game',
    jeux: 'Games',
    date: 'Date',
    lieu: 'Venue',
    organisateur: 'Organiser',
    inscrits: 'Registered',
  },
  homologue: 'FBSE-approved',
  categories: { feminin: 'Women', jeunes: 'Youth', veterans: 'Veterans' },
  solo: '1v1',
  teams: (titulaires) => (titulaires === null ? 'Teams' : `Teams of ${titulaires}`),
  heureDuBenin: 'Benin time',
  ouverture: (date) => `Opens on ${date}`,
  inscrits: (nombre) => `${nombre}\u00a0registered`,
  agenda: 'Add to my calendar',
  contacter: 'Contact the organiser',
  reglement: { complet: 'Full rules', langueFichier: { fr: 'in French', en: 'in English' } },
  infos: {
    accueil: 'Check-in',
    materiel: 'Equipment',
    spectateurs: 'Spectators',
    age: 'Minimum age',
    participation: 'Entry fee',
    cloture: 'Registration closes',
    ans: (n) => `${n}\u00a0years`,
    gratuite: 'Free',
    francs: (nombre) => `CFA\u00a0F\u00a0${nombre}`,
  },
  itineraire: 'Directions',
  nouvelOnglet: '(opens in a new tab)',
  participants: {
    filtre: 'Game',
    titrePage: (nom) => `Participants — ${nom} — Tournaments`,
    description: (nom) => `Participants of the ${nom} tournament.`,
    jeuVide: 'No one has registered for this game yet.',
    nomParticipants: (n) => (n > 1 ? 'participants' : 'participant'),
    nomTeams: (n) => (n > 1 ? 'teams' : 'team'),
    team: 'Team',
    teams: 'Teams',
    alignes: 'Line-up',
    masques: (base, b, masques, n) => {
      const inscrits = `${base}\u00a0registered`;
      if (n >= b) return `${inscrits}, ${b > 1 ? 'none of them shown' : 'not shown'}`;
      return `${inscrits}, ${masques}\u00a0not shown`;
    },
    teamsMasquees: (base, b, masquees, n) => {
      const inscrites = `${base}\u00a0${b !== 1 ? 'teams' : 'team'} registered`;
      if (n >= b) return `${inscrites}, ${b > 1 ? 'none of them shown' : 'not shown'}`;
      return `${inscrites}, ${masquees}\u00a0not shown`;
    },
  },
  panne: {
    titre: 'Tournament',
    indisponible: 'Tournament page unavailable',
    explication: 'This tournament page could not be loaded.',
  },
  demo: {
    partager: 'Share',
    entete: {
      titre: 'Tournament header',
      complet: 'Complete record',
      multi: 'Three games, long name',
      annule: 'Cancelled',
      sobre: 'Online, no image nor time',
      lieuSansFiche: 'Unpublished venue and community',
    },
    etapes: { titre: 'Tournament schedule', trois: 'Three steps', six: 'Six steps, long texts' },
    reglement: {
      titre: 'Tournament rules',
      complet: 'Points and document',
      points: 'Points only',
      document: 'Document only',
    },
    infos: {
      titre: 'Tournament practical information',
      complet: 'Complete record',
      enLigne: 'Online, no texts',
      long: 'Long texts, paid entry',
    },
    participants: {
      titre: 'Tournament participants',
      joueurs: 'Players',
      teams: 'Teams',
      masques: 'Some not shown',
      personne: 'None can be shown',
    },
  },
};

export default ficheTournoi;
