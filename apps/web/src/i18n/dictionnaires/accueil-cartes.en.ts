import type { Traduction } from '../dictionnaire';
import type fr from './accueil-cartes.fr';

const accueilCartes: Traduction<typeof fr> = {
  rejoindre: {
    surTitre: 'Join the FBSE',
    titre: 'Why join us',
    chapo:
      'Player, team, association or venue: joining the FBSE opens up official competitions, the national ranking and the road to the national team.',
    rejoindre: 'Join us',
    enSavoirPlus: 'Learn more',
    avantages: {
      competitions: {
        titre: 'Official competitions',
        texte: 'Access to every FBSE tournament, on site and online, on all official games.',
      },
      classement: {
        titre: 'National ranking',
        texte: 'Every official match counts: your record is tracked and recognised across the country.',
      },
      selection: {
        titre: 'National team',
        texte: 'The best in the ranking represent Benin in international competitions.',
      },
      formation: {
        titre: 'Training and coaching',
        texte: 'Workshops, certified referees and coaches to progress in a structured setting.',
      },
      communaute: { titre: 'Community', texte: 'Join players, teams and communities all over Benin.' },
      equite: {
        titre: 'Fair play',
        texte: 'Clear rules, official refereeing and anti-cheating on every competition.',
      },
    },
  },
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
    rejoindre: {
      titre: 'Why join us',
      deux: 'With both addresses',
      aucune: 'Without any address',
    },
    logos: {
      titre: 'Logo row',
      associations: 'Six associations, without logo',
      partenaires: 'Partners with image and link',
      sansLien: 'Partners without a link',
      long: 'Long name',
      douze: 'Twelve logos',
      association: 'Association',
      partenaire: 'Partner',
      nomLong: 'Benin association of competitive video game players and clubs',
    },
  },
};

export default accueilCartes;
