import { type Parametres, premiere } from '@/composants/FilterChips/adresse';

/** Le jeu et la page demandés ; une valeur mal formée est ignorée. La page 1 ne s'écrit pas. */
export function lireCriteres(parametres: Parametres): { jeu?: string; page?: number } {
  const jeu = premiere(parametres, 'jeu');
  const page = premiere(parametres, 'page') ?? '';
  const numero = /^\d+$/.test(page) ? Number(page) : 0;

  return {
    ...(jeu && /^[A-Za-z0-9_-]{1,200}$/.test(jeu) && { jeu }),
    ...(Number.isSafeInteger(numero) && numero >= 2 && { page: numero }),
  };
}
