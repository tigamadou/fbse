import type { Traduction } from '../dictionnaire';
import type fr from './article.fr';

const article: Traduction<typeof fr> = {
  filAriane: 'Breadcrumb',
  accueil: 'Home',
  actualites: 'News',
  lecture: (n) => `${n} min read`,
  court: (n) => `${n} min`,
  partager: 'Share',
  partageArticle: 'Share the article',
  whatsapp: 'Share on WhatsApp',
  tournoiLie: 'Related tournament',
  voir: 'View',
  lies: 'Related articles',
};

export default article;
