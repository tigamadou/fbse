import type { Traduction } from '@/i18n/dictionnaire';

export const fr = {
  titre: 'Pagination',
  exemples: {
    adresse: 'Page lue dans l’adresse',
    aucun: 'Aucun élément : rien n’est affiché',
    'une-page': 'Une seule page',
    premiere: 'Première page',
    milieu: 'Au milieu',
    derniere: 'Dernière page',
    'nom-long': 'Nom très long',
  },
  noms: {
    joueurs: 'joueurs',
    long: 'joueurs référencés dans la base de la Fédération Béninoise des Sports Électroniques',
  },
};

export const en: Traduction<typeof fr> = {
  titre: 'Pagination',
  exemples: {
    adresse: 'Page read from the address',
    aucun: 'No item: nothing is shown',
    'une-page': 'A single page',
    premiere: 'First page',
    milieu: 'In the middle',
    derniere: 'Last page',
    'nom-long': 'Very long name',
  },
  noms: {
    joueurs: 'players',
    long: 'players listed in the database of the Beninese Federation of Electronic Sports',
  },
};
