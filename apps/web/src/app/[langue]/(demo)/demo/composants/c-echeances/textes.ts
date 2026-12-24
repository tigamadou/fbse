import type { Traduction } from '@/i18n/dictionnaire';

export const fr = {
  titre: 'Échéances',
  exemples: { avec: 'Avec les sélections', sans: 'Sans les sélections' },
  noms: {
    stage: 'Stage de préparation',
    afrique: 'Championnats d’Afrique de l’esport',
    longue: 'Championnats intercontinentaux des sélections nationales de sports électroniques par équipes',
  },
  lieux: { cotonou: 'Cotonou · Palais des Sports', aConfirmer: 'Lieu à confirmer' },
};

export const en: Traduction<typeof fr> = {
  titre: 'Events',
  exemples: { avec: 'With the teams', sans: 'Without the teams' },
  noms: {
    stage: 'Training camp',
    afrique: 'African Esports Championships',
    longue: 'Intercontinental championships of national electronic sports teams, team event',
  },
  lieux: { cotonou: 'Cotonou · Sports Palace', aConfirmer: 'Venue to be confirmed' },
};
