import type { Traduction } from '@/i18n/dictionnaire';

export const fr = {
  titre: 'Tableau',
  exemples: { classement: 'Triable et paginé', sansTri: 'Sans tri, texte long', aucune: 'Aucune ligne' },
  legende: 'Classement des joueurs',
  legendeLongue: 'Joueurs aux noms longs',
  colonnes: {
    rang: 'Rang',
    joueur: 'Joueur',
    departement: 'Département',
    team: 'Team',
    tournois: 'Tournois',
    points: 'Points',
  },
  joueurs: 'joueurs',
  nomLong: 'Zangbéto le Gardien des Nuits de Porto-Novo et de toute la vallée de l’Ouémé',
  teamLongue: '[AKP] Association sportive et culturelle des joueurs d’Akpakpa Football Club',
  aucune: 'Sans ligne, la page affiche un état vide à la place du tableau.',
};

export const en: Traduction<typeof fr> = {
  titre: 'Table',
  exemples: { classement: 'Sortable and paginated', sansTri: 'No sorting, long text', aucune: 'No row' },
  legende: 'Player rankings',
  legendeLongue: 'Players with long names',
  colonnes: {
    rang: 'Rank',
    joueur: 'Player',
    departement: 'Department',
    team: 'Team',
    tournois: 'Tournaments',
    points: 'Points',
  },
  joueurs: 'players',
  nomLong: 'Zangbéto the Keeper of the Nights of Porto-Novo and of the whole Ouémé valley',
  teamLongue: '[AKP] Sports and cultural association of the players of Akpakpa Football Club',
  aucune: 'With no row, the page shows an empty state instead of the table.',
};
