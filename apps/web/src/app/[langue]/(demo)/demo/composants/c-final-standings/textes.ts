import type { Traduction } from '@/i18n/dictionnaire';

export const fr = {
  titre: 'Classement final',
  exemples: {
    vainqueur: 'Avec un vainqueur',
    sansVainqueur: 'Sans vainqueur',
    masque: 'Joueurs non affichés',
    teams: 'Teams',
    suite: 'Page suivante',
    long: 'Nom long',
    vide: 'Sans place',
  },
};

export const en: Traduction<typeof fr> = {
  titre: 'Final standings',
  exemples: {
    vainqueur: 'With a winner',
    sansVainqueur: 'No winner',
    masque: 'Players not shown',
    teams: 'Teams',
    suite: 'Next page',
    long: 'Long name',
    vide: 'No place',
  },
};
