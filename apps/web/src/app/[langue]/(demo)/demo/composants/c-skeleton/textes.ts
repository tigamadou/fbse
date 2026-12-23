import type { Traduction } from '@/i18n/dictionnaire';

export const fr = {
  titre: 'Squelettes',
  exemples: {
    ligne: 'Ligne',
    avatar: 'Avatar',
    carte: 'Carte',
    'ligne-tableau': 'Ligne de tableau',
    planche: 'Chargement d’un classement',
    etroit: 'Dans un conteneur étroit',
  },
};

export const en: Traduction<typeof fr> = {
  titre: 'Skeletons',
  exemples: {
    ligne: 'Line',
    avatar: 'Avatar',
    carte: 'Card',
    'ligne-tableau': 'Table row',
    planche: 'Loading rankings',
    etroit: 'In a narrow container',
  },
};
