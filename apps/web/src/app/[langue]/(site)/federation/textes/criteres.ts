import type { CriteresTextes, Famille } from '@/api/textes';
import { type Parametres, premiere } from '@/composants/FilterChips/adresse';
import textes from '@/i18n/dictionnaires/textes.fr';

/** Critères lus dans l'adresse. Une valeur non valable est écartée : jamais d'erreur. */
export function lireCriteres(parametres: Parametres): CriteresTextes {
  const famille = premiere(parametres, 'famille') ?? '';
  // Comptés en caractères entiers, comme l'API ; elle retire aussi le caractère nul
  const q = Array.from((premiere(parametres, 'q') ?? '').replaceAll('\u0000', '').trim())
    .slice(0, 100)
    .join('')
    .trimEnd();

  return {
    famille: Object.hasOwn(textes.familles, famille) ? (famille as Famille) : undefined,
    q: q || undefined,
  };
}
