import type { Traduction } from '../dictionnaire';
import type fr from './cartes.fr';

const cartes: Traduction<typeof fr> = {
  statuts: {
    'a-venir': 'Upcoming',
    'inscriptions-ouvertes': 'Registration open',
    'en-cours': 'In progress',
    'en-direct': 'Live',
    termine: 'Finished',
    annule: 'Cancelled',
  },
  officiel: 'FBSE official',
  communautaire: 'Community',
  joueur: 'player',
  joueurs: 'players',
  podium: 'podium',
  podiums: 'podiums',
  inscrit: 'registered',
  inscrits: 'registered',
  direct: 'Live',
  vainqueur: 'Winner:',
  contre: 'versus',
  demo: {
    match: {
      titre: 'Match row',
      termine: 'Finished',
      direct: 'Live',
      aVenir: 'Upcoming',
      sansHeure: 'Without time',
      longs: 'Long names',
    },
    carte: {
      photo: 'With a photo',
      sansImage: 'Without image',
      titre: 'Card',
      joueurs: 'Players',
      teams: 'Teams',
      tournois: 'Tournaments',
      absents: 'Missing data',
      longs: 'Long texts',
      combat: 'Fighting game',
      football: 'Football game',
      lieu: 'Friendship Stadium, Cotonou',
      coupe: 'Benin Cup',
      openNational: 'National Open',
      nomLong: 'Sèdjro, the very patient captain of the team from Abomey-Calavi',
      titreLong: 'Third stage of the National Open of fighting games held in Abomey-Calavi',
    },
    label: {
      titre: 'Label',
      encadre: 'Framed',
      dense: 'Dense, in a list',
    },
    statut: {
      titre: 'Status',
      teintes: 'Tinted',
      surPhoto: 'On a photo',
      etroit: 'Long label in a narrow container',
    },
  },
};

export default cartes;
