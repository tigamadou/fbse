import type { Traduction } from '../dictionnaire';
import type fr from './listes.fr';

const listes: Traduction<typeof fr> = {
  filtres: { titre: 'Active filters', retirer: 'Remove filter', toutEffacer: 'Clear all' },
  pagination: { nom: 'Pagination', precedente: 'Previous page', suivante: 'Next page', page: 'Page', sur: 'of' },
};

export default listes;
