import type { Traduction } from '../dictionnaire';
import type fr from './accueil-cartes.fr';

const accueilCartes: Traduction<typeof fr> = {
  demo: {
    actualite: {
      titre: 'News card',
      accueil: 'Home page',
      liste: 'List',
      ligne: 'In a row on mobile',
      liee: 'Related article',
      sansImage: 'Without image',
      nonTraduit: 'Untranslated text',
      longs: 'Very long title',
      article: 'The national team unveiled ahead of the African championships',
      chapo: 'Eight players will wear the national colours, after three months of qualifiers across the departments.',
    },
    communaute: {
      titre: 'Community card',
      liens: 'With and without a link',
      sansImage: 'Without image',
      longs: 'Long texts',
      grille: 'Grid of four',
      nom: 'Cotonou Tekken',
      jeu: 'Fighting game',
      nomLong: 'The large community of fighting game players from Abomey-Calavi and surroundings',
    },
    chiffre: {
      titre: 'Key figure',
      valeurs: 'Five figures',
      limites: 'Edge cases',
      bas: 'Below the fold',
      joueurs: 'registered players',
      teams: 'teams',
      tournois: 'tournaments organised',
      matchs: 'matches played',
      lieux: 'partner venues',
      long: 'players registered across the twelve departments since the federation was founded',
    },
  },
};

export default accueilCartes;
