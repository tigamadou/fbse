import type { Traduction } from '@/i18n/dictionnaire';

export const fr = {
  titre: 'Palmarès',
  exemples: { avec: 'Avec la sélection', sans: 'Sans la sélection', partagees: 'Places partagées' },
  competitions: {
    afrique: 'Championnats d’Afrique — Tekken',
    equipes: 'Coupe d’Afrique eFootball — par équipes',
    mondial: 'Mondial — EA FC',
    longue: 'Championnats intercontinentaux des sélections nationales de sports électroniques par équipes',
  },
};

export const en: Traduction<typeof fr> = {
  titre: 'Results',
  exemples: { avec: 'With the team', sans: 'Without the team', partagees: 'Shared places' },
  competitions: {
    afrique: 'African Championships — Tekken',
    equipes: 'eFootball Africa Cup — teams',
    mondial: 'World Championship — EA FC',
    longue: 'Intercontinental championships of national electronic sports teams, team event',
  },
};
