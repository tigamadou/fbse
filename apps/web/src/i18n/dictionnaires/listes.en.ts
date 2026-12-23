import type { Traduction } from '../dictionnaire';
import type fr from './listes.fr';

const listes: Traduction<typeof fr> = {
  filtres: { titre: 'Active filters', retirer: 'Remove filter', toutEffacer: 'Clear all' },
  pagination: { nom: 'Pagination', precedente: 'Previous page', suivante: 'Next page', page: 'Page', sur: 'of' },
  tableau: { aideTri: 'Column headers are sort links.' },
  squelette: { chargement: 'Loading…' },
  erreur: { reessayer: 'Try again' },
};

export default listes;
