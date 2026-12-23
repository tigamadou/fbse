import { type Parametres, premiere } from '../FilterChips/adresse';

/** Les numéros à montrer : les extrémités, la page courante et ses voisines. */
export function pagesAffichees(courante: number, total: number): (number | 'ellipse')[] {
  const voulus = [1, total, courante - 1, courante, courante + 1];
  // Près d'un bout, une page de plus évite une liste trop courte
  if (courante <= 2) voulus.push(3);
  if (courante >= total - 1) voulus.push(total - 2);
  const numeros = [...new Set(voulus)].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b);

  return numeros.flatMap((numero, rang) => {
    const trou = numero - (numeros[rang - 1] ?? 0);
    if (trou <= 1) return [numero];
    // Une ellipse ne remplace jamais un seul numéro
    return [trou === 2 ? numero - 1 : ('ellipse' as const), numero];
  });
}

/** Paramètre « page » de l'adresse, toujours dans les bornes. */
export function lirePage(parametres: Parametres, totalPages: number): number {
  const valeur = premiere(parametres, 'page') ?? '';
  const page = /^\d+$/.test(valeur) ? Number(valeur) : 1;
  return Math.min(Math.max(page, 1), Math.max(totalPages, 1));
}
