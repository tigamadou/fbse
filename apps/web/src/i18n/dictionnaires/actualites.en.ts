import type { Traduction } from '../dictionnaire';
import type fr from './actualites.fr';

const actualites: Traduction<typeof fr> = {
  titre: 'News',
  description: 'News from the Benin Esports Federation.',
  accueil: 'Home',
  filAriane: 'Breadcrumb',
  filtres: 'Categories',
  toutes: 'All',
  recherche: { libelle: 'Search articles', bouton: 'Search' },
  lire: 'Read the article',
  nomTotal: 'articles',
  resultats: (n) => (n === 1 ? '1 result' : `${n} results`),
  vide: {
    titre: 'No articles found',
    explication: 'Try other words or another category.',
    action: 'Clear filter and search',
  },
  aucun: { titre: 'No news yet', explication: 'Federation articles will appear here.' },
  panne: { titre: 'News unavailable', explication: 'The service is not responding. Try again shortly.' },
};

export default actualites;
