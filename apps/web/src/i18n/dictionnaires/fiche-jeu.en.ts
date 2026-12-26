import type { Traduction } from '../dictionnaire';
import type fr from './fiche-jeu.fr';

// En anglais, le singulier vaut pour 1 seulement : « 0 members »
const pluriel = (n: number, un: string, plusieurs: string) => (n === 1 ? un : plusieurs);

const ficheJeu: Traduction<typeof fr> = {
  titreOfficiel: 'Official FBSE title',
  horsTitres: 'This game is no longer an official title.',
  pegi: (age) => `PEGI ${age}`,
  reglement: (format) => `Federation rules · ${format}`,
  langueFichier: { fr: 'in French', en: 'in English' },
  chiffres: {
    titre: 'Key figures',
    tournois: (n) => pluriel(n, 'tournament held', 'tournaments held'),
    joueurs: (n) => pluriel(n, 'player', 'players'),
    teams: (n) => pluriel(n, 'team', 'teams'),
    communautes: (n) => pluriel(n, 'community', 'communities'),
  },
  aPropos: 'About',
  aVenir: 'Upcoming tournaments',
  teams: 'Active teams',
  communautes: 'Communities',
  passes: 'Past tournaments',
  voirTout: 'See all',
  membres: (nombre, n) => `${nombre} ${pluriel(n, 'member', 'members')}`,
  titrePage: (nom) => `${nom} — Games`,
  description: (nom) => `${nom} in Benin: the game page of the Benin Esports Federation.`,
  image: (nom) => `${nom} key art`,
  panne: {
    titre: 'Game',
    indisponible: 'Game page unavailable',
    explication: 'The game page could not be loaded.',
  },
  demo: {
    tuileClaire: 'On a light background',
    enTete: {
      titre: 'Game header',
      cas: {
        complet: 'Complete',
        sansImages: 'No banner, no logo',
        vide: 'Optional fields left empty',
        retire: 'Deactivated game',
        long: 'Long name',
        nonTraduit: 'Untranslated content',
      },
    },
    tournois: {
      titre: 'Tournament list',
      cas: {
        aVenir: 'Upcoming, with links',
        passes: 'Past, without links',
        long: 'Long names, no venue',
        lieuLong: 'One date, long venue',
      },
    },
    communautes: { titre: 'Community list', cas: { liens: 'With links', sansLiens: 'No link, long name' } },
    teams: { titre: 'Team list', cas: { liens: 'With links', sansLiens: 'No link', long: 'Long names, logo' } },
    donnees: {
      nom: 'Demo game',
      nomLong: 'Interplanetary fighting championship — collector anniversary edition',
      editeur: 'Fictional studio',
      genre: 'Fighting',
      tournoi: 'Demo open',
      tournoiLong: 'Abomey-Calavi National Inter-Club Esports Championship — Grand Final',
      lieu: 'Fictional hall, Cotonou',
      lieuLong: 'Great multipurpose hall of the fictional sports complex of Abomey-Calavi, Godomey',
      communaute: 'Demo community',
      communauteLongue: 'Association of fighting game players of the Abomey-Calavi commune',
      team: 'Demo team',
      teamLongue: 'Sports association of the virtual fighters of Abomey-Calavi and Godomey',
      ville: 'Fictional town',
      villeLongue: 'Fictional commune of Abomey-Calavi, district of Godomey',
    },
  },
};

export default ficheJeu;
