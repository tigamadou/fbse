import type { Traduction } from '../dictionnaire';
import type fr from './fiche-joueur.fr';

const ficheJoueur: Traduction<typeof fr> = {
  blocs: { teams: 'Teams', gamertags: 'Gamertags', partage: 'Share this profile', tournois: 'Tournaments' },
  equipes: 'Current teams',
  jeux: 'Games',
  depuisBase: (mois) => `In the database since ${mois}`,
  roles: { joueur: 'Player', manager: 'Manager', entraineur: 'Coach', capitaine: 'captain' },
  colonnes: { team: 'Team', role: 'Role', entree: 'Joined', sortie: 'Left' },
  actuel: 'Current',
  legende: 'Team history',
  filAriane: 'Breadcrumb',
  accueil: 'Home',
  annuaire: 'Players',
  titrePage: (pseudo) => `${pseudo} — Players`,
  description: (pseudo, nom) => `Profile of ${pseudo}${nom ? ` (${nom})` : ''} at the Benin Esports Federation.`,
  panne: { titre: 'Profile', indisponible: 'Profile unavailable', explication: 'This profile could not be loaded.' },
  tournoisJoues: (ecrit, n) => `${ecrit}\u00a0${n === 1 ? 'tournament played' : 'tournaments played'}`,
  voirTout: 'View all',
  voirToutNom: (nom) => `View all: ${nom}’s tournaments`,
  tournois: {
    titre: (nom) => `${nom}’s tournaments`,
    description: (nom) => `Tournaments played by ${nom}.`,
    fil: 'Tournaments',
    nomTotal: (n) => (n === 1 ? 'tournament' : 'tournaments'),
    aucun: 'No tournament played',
    aucunExplication: 'Tournaments played will appear here.',
    panne: { indisponible: 'Tournaments unavailable', explication: 'These tournaments could not be loaded.' },
  },
  demo: {
    joues: {
      titre: 'Played tournaments',
      cas: { complet: 'Full list', sansLiens: 'Pages not open yet', long: 'Long names' },
    },
    enTete: {
      titre: 'Profile header',
      cas: {
        complet: 'Full profile',
        minimal: 'Username only',
        sansPartage: 'Without a share link',
        long: 'Long texts',
      },
      departementLong: 'Fictitious department with a particularly long name',
    },
    gamertags: {
      titre: 'Player gamertags',
      cas: { complet: 'Six usernames', long: 'Long texts', vide: 'No username (nothing is shown)' },
    },
    partage: {
      titre: 'Share card',
      cas: { joueur: 'Player profile', codeLong: 'Long code' },
      fictif: 'This link is fictitious: its full screen page answers 404.',
    },
  },
};

export default ficheJoueur;
