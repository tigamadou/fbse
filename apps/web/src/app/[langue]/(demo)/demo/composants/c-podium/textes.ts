import type { Traduction } from '@/i18n/dictionnaire';

export const fr = {
  partagee: 'Troisième place partagée',
  sansVainqueur: 'Sans vainqueur',
  masque: 'Joueurs non affichés',
  absent: 'Première place absente',
};

export const en: Traduction<typeof fr> = {
  partagee: 'Shared third place',
  sansVainqueur: 'No winner',
  masque: 'Players not shown',
  absent: 'Missing first place',
};
