import type { Traduction } from '../dictionnaire';
import type fr from './fiche-team.fr';

const ficheTeam: Traduction<typeof fr> = {
  filAriane: 'Breadcrumb',
  accueil: 'Home',
  annuaire: 'Teams',
  titrePage: (nom, tag) => `${nom} [${tag}] — Teams`,
  description: (nom) => `${nom} team page: roster and history.`,
  panne: { titre: 'Team', indisponible: 'Team page unavailable', explication: 'This team page could not be loaded.' },
  blocs: { effectif: 'Current roster', historique: 'Player history', tournois: 'Tournaments' },
  jeux: 'Games',
  club: (nom) => `Affiliated club: ${nom}`,
  creee: (mois) => `Founded ${mois}`,
  depuis: (mois) => `Since ${mois}`,
  membres: (total, n, caches, k) => {
    const base = `${total}\u00a0${n > 1 ? 'members' : 'member'}`;
    if (k === 0) return base;
    if (k >= n) return n > 1 ? `${base}, none of them shown` : `${base}, not shown`;
    return `${base}, ${caches}\u00a0not shown`;
  },
  absents: (ecrit, n) => `${ecrit}\u00a0${n > 1 ? 'people are' : 'person is'} not listed in this history.`,
  joueur: 'Player',
  legende: 'Player history',
  tournoisJoues: (ecrit, n) => `${ecrit}\u00a0${n === 1 ? 'tournament played' : 'tournaments played'}`,
  voirTout: 'View all',
  voirToutNom: (nom) => `View all: ${nom}’s tournaments`,
  tournois: {
    titre: (nom) => `${nom}’s tournaments`,
    description: (nom) => `Tournaments played by ${nom}.`,
    fil: 'Tournaments',
    nomTotal: (n) => (n === 1 ? 'tournament' : 'tournaments'),
    aucun: 'No tournament to show',
    aucunExplication: 'Tournaments played will appear here.',
    panne: { indisponible: 'Tournaments unavailable', explication: 'These tournaments could not be loaded.' },
  },
  demo: {
    enTete: {
      titre: 'Team header',
      cas: { complet: 'Full team', logo: 'With a logo', minimal: 'No game, club or date', long: 'Long texts' },
      nomLong: 'Fictitious association of players from the coastal region 2026',
      villeLongue: 'Fictitious town with a particularly long name, Test-on-Lagoon',
      clubLong: 'Fictitious sports and cultural union of the coastal youth',
    },
    effectif: {
      titre: 'Team roster',
      cas: {
        complet: 'Full roster',
        sansLiens: 'Profiles not open yet',
        masques: 'With members not shown',
        tousMasques: 'No member to show',
        long: 'Long username',
      },
    },
    historique: {
      titre: 'Player history',
      cas: {
        team: 'On a team page',
        joueur: 'On a player profile',
        sansLiens: 'Pages not open yet',
        long: 'Long names',
        avecAbsents: 'With people not shown',
        tousAbsents: 'No one to show',
      },
    },
  },
};

export default ficheTeam;
