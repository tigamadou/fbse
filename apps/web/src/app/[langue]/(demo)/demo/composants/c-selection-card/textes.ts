import type { Traduction } from '@/i18n/dictionnaire';

export const fr = {
  titre: 'Carte de sélection',
  exemples: { variantes: 'Avec et sans photo, lien et échéance' },
  echeance: 'Championnats intercontinentaux des sélections nationales de sports électroniques par équipes',
  jeuLong: 'Jeu de combat au nom particulièrement long, édition des champions',
};

export const en: Traduction<typeof fr> = {
  titre: 'Team card',
  exemples: { variantes: 'With and without photo, link and event' },
  echeance: 'Intercontinental championships of national electronic sports teams, team event',
  jeuLong: 'Fighting game with a particularly long name, champions edition',
};
