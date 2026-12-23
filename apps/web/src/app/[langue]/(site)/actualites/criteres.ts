import type { CriteresListe } from '@/api/actualites';
import type { Categorie } from '@/api/contenus';
import { type Parametres, premiere } from '@/composants/FilterChips/adresse';
import categories from '@/i18n/dictionnaires/categories.fr';

/** Critères de la liste lus dans l'adresse. Une valeur non valable est écartée : jamais d'erreur. */
export function lireCriteres(parametres: Parametres): CriteresListe {
  const categorie = premiere(parametres, 'categorie') ?? '';
  // Comptés en caractères entiers, comme l'API ; elle retire aussi le caractère nul
  const q = Array.from((premiere(parametres, 'q') ?? '').replaceAll('\u0000', '').trim())
    .slice(0, 100)
    .join('')
    .trimEnd();
  const page = premiere(parametres, 'page') ?? '';
  const numero = /^\d+$/.test(page) ? Number(page) : 1;

  return {
    categorie: Object.hasOwn(categories, categorie) ? (categorie as Categorie) : undefined,
    q: q || undefined,
    page: Number.isSafeInteger(numero) && numero >= 2 ? numero : undefined,
  };
}
