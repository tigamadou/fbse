import type { Traduction } from '@/i18n/dictionnaire';

export const fr = {
  titre: 'Fil des résultats',
  exemples: { liens: 'Trois jours', sansLiens: 'Sans page de tournoi, jours coupés par la pagination' },
};

export const en: Traduction<typeof fr> = {
  titre: 'Results feed',
  exemples: { liens: 'Three days', sansLiens: 'No tournament page, days split by pagination' },
};
