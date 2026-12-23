import type { Traduction } from '@/i18n/dictionnaire';

export const fr = {
  titre: 'État d’erreur',
  exemples: { classement: 'Chargement impossible', long: 'Texte très long' },
  erreur: 'Le classement n’a pas pu être chargé',
  explication: 'La connexion semble lente ou interrompue. Vos filtres sont conservés.',
  erreurLongue: 'Le classement national des joueurs de la saison en cours n’a pas pu être chargé',
  explicationLongue:
    'La connexion semble lente ou interrompue, ou le service des classements est momentanément indisponible. Vos filtres, votre tri et votre page sont conservés : réessayez dans quelques instants.',
};

export const en: Traduction<typeof fr> = {
  titre: 'Error state',
  exemples: { classement: 'Loading failed', long: 'Very long text' },
  erreur: 'The rankings could not be loaded',
  explication: 'The connection seems slow or interrupted. Your filters are kept.',
  erreurLongue: 'The national player rankings of the current season could not be loaded',
  explicationLongue:
    'The connection seems slow or interrupted, or the rankings service is unavailable for the moment. Your filters, sorting and page are kept: try again in a few moments.',
};
