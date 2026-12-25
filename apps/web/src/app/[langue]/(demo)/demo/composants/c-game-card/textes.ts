import type { Traduction } from '@/i18n/dictionnaire';

export const fr = {
  titre: 'Carte d’un jeu',
  exemples: {
    grille: 'La grille des jeux',
    logos: 'Logo haut et logo large',
    limites: 'Champs vides, un seul tournoi et textes très longs',
  },
  combat: 'Combat',
  football: 'Football',
  strategie: 'Stratégie',
};

export const en: Traduction<typeof fr> = {
  titre: 'Game card',
  exemples: {
    grille: 'The games grid',
    logos: 'Tall logo and wide logo',
    limites: 'Empty fields, a single tournament and very long texts',
  },
  combat: 'Fighting',
  football: 'Football',
  strategie: 'Strategy',
};
