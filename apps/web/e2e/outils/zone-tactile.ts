import type { Locator } from '@playwright/test';

/**
 * Étendue, en pixels, de la zone qui reçoit réellement le doigt autour du centre de l'élément. La boîte de l'élément ne
 * suffit pas : un pseudo-élément agrandit la zone au-delà du dessin, et un voisin peut en recouvrir une partie.
 */
export function zoneTactile(cible: Locator): Promise<{ largeur: number; hauteur: number }> {
  return cible.evaluate((element) => {
    element.scrollIntoView({ block: 'center', inline: 'center' });
    const { x, y, width, height } = element.getBoundingClientRect();
    const [cx, cy] = [x + width / 2, y + height / 2];
    const touche = (dx: number, dy: number) => element.contains(document.elementFromPoint(cx + dx, cy + dy));
    const portee = (dx: number, dy: number) => {
      let pas = 0;
      while (pas < 100 && touche((pas + 1) * dx, (pas + 1) * dy)) pas += 1;
      return pas;
    };
    if (!touche(0, 0)) return { largeur: 0, hauteur: 0 };
    return { largeur: 1 + portee(-1, 0) + portee(1, 0), hauteur: 1 + portee(0, -1) + portee(0, 1) };
  });
}

/** Parmi les éléments donnés, ceux dont la zone tactile n'atteint pas 44 × 44 px, avec leur taille. */
export async function zonesTropPetites(cibles: Locator[]): Promise<string[]> {
  const trop_petites: string[] = [];
  for (const cible of cibles) {
    const { largeur, hauteur } = await zoneTactile(cible);
    if (largeur >= 44 && hauteur >= 44) continue;
    const nom = await cible.evaluate((e) => e.getAttribute('aria-label') ?? e.textContent);
    trop_petites.push(`${nom} : ${largeur} × ${hauteur}`);
  }
  return trop_petites;
}
