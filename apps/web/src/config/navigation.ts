export type ClePage =
  | 'tournois'
  | 'calendrier'
  | 'circuits'
  | 'resultats'
  | 'classements'
  | 'jeux'
  | 'joueurs'
  | 'teams'
  | 'lieux'
  | 'communautes'
  | 'associations'
  | 'federation'
  | 'bureau'
  | 'textes'
  | 'selections'
  | 'partenaires'
  | 'contact'
  | 'actualites'
  | 'mentions-legales'
  | 'cgu'
  | 'confidentialite'
  | 'protection-des-mineurs'
  | 'connexion'
  | 'inscription'
  | 'compte'
  | 'recherche';

export type Rubrique = 'competitions' | 'base' | 'federation' | 'actualites' | 'legal';
export type Page = { cle: ClePage; chemin: string; rubrique: Rubrique | null; disponible: boolean };

// Toutes les pages de la plateforme. Livrer une page : passer « disponible » à true, sinon aucun lien n'y mène.
const page = (cle: ClePage, rubrique: Rubrique | null, chemin = `/${cle}`): Page => ({
  cle,
  chemin,
  rubrique,
  disponible: false,
});

export const PAGES: Record<ClePage, Page> = {
  tournois: { ...page('tournois', 'competitions'), disponible: true },
  calendrier: { ...page('calendrier', 'competitions'), disponible: true },
  circuits: page('circuits', 'competitions'),
  resultats: page('resultats', 'competitions'),
  classements: page('classements', 'competitions'),
  jeux: { ...page('jeux', 'base'), disponible: true },
  joueurs: { ...page('joueurs', 'base'), disponible: true },
  teams: { ...page('teams', 'base'), disponible: true },
  lieux: { ...page('lieux', 'base'), disponible: true },
  communautes: { ...page('communautes', 'base'), disponible: true },
  associations: { ...page('associations', 'base'), disponible: true },
  federation: { ...page('federation', 'federation'), disponible: true },
  bureau: { ...page('bureau', 'federation', '/federation/bureau'), disponible: true },
  textes: { ...page('textes', 'federation', '/federation/textes'), disponible: true },
  selections: { ...page('selections', 'federation'), disponible: true },
  partenaires: { ...page('partenaires', 'federation'), disponible: true },
  contact: { ...page('contact', 'federation'), disponible: true },
  actualites: { ...page('actualites', 'actualites'), disponible: true },
  'mentions-legales': { ...page('mentions-legales', 'legal'), disponible: true },
  cgu: { ...page('cgu', 'legal'), disponible: true },
  confidentialite: { ...page('confidentialite', 'legal'), disponible: true },
  'protection-des-mineurs': { ...page('protection-des-mineurs', 'legal'), disponible: true },
  connexion: page('connexion', null),
  inscription: page('inscription', null),
  compte: page('compte', null),
  recherche: page('recherche', null),
};

/** Liens de l'en-tête, dans l'ordre. « tournois » s'y lit « Compétitions ». */
export const NAVIGATION: ClePage[] = [
  'tournois',
  'jeux',
  'joueurs',
  'teams',
  'communautes',
  'federation',
  'actualites',
];

/** Colonnes du pied de page, dans l'ordre. */
export const PIED: { rubrique: Rubrique; pages: ClePage[] }[] = [
  { rubrique: 'federation', pages: ['federation', 'bureau', 'textes', 'contact'] },
  { rubrique: 'competitions', pages: ['tournois', 'circuits', 'calendrier', 'classements'] },
  { rubrique: 'base', pages: ['joueurs', 'teams', 'lieux', 'communautes', 'jeux', 'associations'] },
  { rubrique: 'legal', pages: ['mentions-legales', 'cgu', 'confidentialite', 'protection-des-mineurs'] },
];
