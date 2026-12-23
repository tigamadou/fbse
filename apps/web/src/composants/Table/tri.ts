import { type Parametres, premiere } from '../FilterChips/adresse';

export type Sens = 'asc' | 'desc';
export type Tri = { colonne: string; sens: Sens };

/** Paramètres « tri » et « sens » de l'adresse ; `defaut` si la colonne n'est pas triable. */
export function lireTri(parametres: Parametres, triables: string[], defaut: Tri): Tri {
  const colonne = premiere(parametres, 'tri') ?? defaut.colonne;
  if (!triables.includes(colonne)) return defaut;
  const sens = premiere(parametres, 'sens');
  return { colonne, sens: sens === 'asc' || sens === 'desc' ? sens : defaut.sens };
}
