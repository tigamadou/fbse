import type { Traduction } from '@/i18n/dictionnaire';

export const fr = {
  titre: 'État vide',
  exemples: { action: 'Avec une action', sans: 'Sans action', long: 'Texte très long' },
  vide: 'Aucun tournoi ne correspond',
  explication: 'Aucun tournoi Clash Royale dans le Zou ce mois-ci. Élargissez la période ou le département.',
  effacer: 'Effacer les filtres',
  videLong: 'Aucun tournoi officiel ni communautaire ne correspond à l’ensemble de vos critères de recherche',
  explicationLongue:
    'Aucun tournoi Clash Royale n’est annoncé dans le département du Zou pour ce mois-ci, ni dans les communes voisines. Élargissez la période, choisissez un autre département ou revenez dans quelques jours.',
};

export const en: Traduction<typeof fr> = {
  titre: 'Empty state',
  exemples: { action: 'With an action', sans: 'Without action', long: 'Very long text' },
  vide: 'No matching tournament',
  explication: 'No Clash Royale tournament in Zou this month. Widen the period or the department.',
  effacer: 'Clear the filters',
  videLong: 'No official or community tournament matches all of the search criteria you have selected',
  explicationLongue:
    'No Clash Royale tournament is announced in the Zou department this month, nor in the neighbouring towns. Widen the period, choose another department or come back in a few days.',
};
