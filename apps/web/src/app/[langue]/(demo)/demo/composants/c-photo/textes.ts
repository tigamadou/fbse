import type { Traduction } from '@/i18n/dictionnaire';

export const fr = {
  titre: 'Photo',
  exemples: {
    differee: 'Différée',
    prioritaire: 'Prioritaire',
    sansDeclinaison: 'Sans déclinaison',
    decorative: 'Décorative',
  },
  description: 'Formes grises abstraites',
};

export const en: Traduction<typeof fr> = {
  titre: 'Photo',
  exemples: {
    differee: 'Lazy',
    prioritaire: 'Priority',
    sansDeclinaison: 'Without variants',
    decorative: 'Decorative',
  },
  description: 'Abstract grey shapes',
};
