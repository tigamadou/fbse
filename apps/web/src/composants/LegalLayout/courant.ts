/** Article en cours de lecture, d'après le bord haut de chacun, relatif à l'écran et dans l'ordre de la page. */
export function articleCourant(
  positions: { cle: string; haut: number }[],
  ecran: { hauteur: number; enBas: boolean },
  vise?: string,
): string | undefined {
  const seuil = ecran.hauteur / 3;
  // L'article de l'ancre reste le sien tant qu'il est à sa place, même si le suivant a déjà passé le seuil
  const limite = ecran.enBas ? ecran.hauteur : seuil;
  const ancre = positions.find(({ cle, haut }) => cle === vise && haut >= 0 && haut <= limite);
  if (ancre) return ancre.cle;
  // En bas de page, les derniers articles, trop courts, n'atteignent jamais le seuil
  if (ecran.enBas) return positions.at(-1)?.cle;
  return positions.findLast(({ haut }) => haut <= seuil)?.cle;
}
