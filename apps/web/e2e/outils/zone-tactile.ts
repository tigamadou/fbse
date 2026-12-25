import type { Locator } from '@playwright/test';

/** `ecartX` et `ecartY` : du centre de la boîte au centre de la zone, quand celle-ci déborde d'un seul côté. */
type Zone = { largeur: number; hauteur: number; ecartX: number; ecartY: number };

/**
 * Étendue, en pixels, de la zone qui reçoit réellement le doigt autour du centre de l'élément. La boîte de l'élément ne
 * suffit pas : un pseudo-élément agrandit la zone au-delà du dessin, et un voisin peut en recouvrir une partie.
 *
 * L'indicateur du serveur de développement de Next (« nextjs-portal ») n'est pas un voisin : il n'existe pas une fois
 * compilé, mais s'élargit sur le bas de l'écran pendant une compilation. Chaque sonde le masque dans le même
 * « evaluate » que sa mesure, pour qu'il ne puisse pas apparaître entre les deux.
 */
export function zoneTactile(cible: Locator): Promise<Zone> {
  return cible.evaluate((element) => {
    document.querySelectorAll<HTMLElement>('nextjs-portal').forEach((p) => (p.style.display = 'none'));
    element.scrollIntoView({ block: 'center', inline: 'center' });
    const { x, y, width, height } = element.getBoundingClientRect();
    const [cx, cy] = [x + width / 2, y + height / 2];
    const touche = (dx: number, dy: number) => element.contains(document.elementFromPoint(cx + dx, cy + dy));
    const portee = (dx: number, dy: number) => {
      let pas = 0;
      while (pas < 100 && touche((pas + 1) * dx, (pas + 1) * dy)) pas += 1;
      return pas;
    };
    if (!touche(0, 0)) return { largeur: 0, hauteur: 0, ecartX: 0, ecartY: 0 };
    const [gauche, droite, haut, bas] = [portee(-1, 0), portee(1, 0), portee(0, -1), portee(0, 1)];
    return {
      largeur: 1 + gauche + droite,
      hauteur: 1 + haut + bas,
      ecartX: (droite - gauche) / 2,
      ecartY: (bas - haut) / 2,
    };
  });
}

/**
 * Coins du carré de 44 px recouverts par un voisin, que les deux axes ne voient pas. Sondés à 15 px du centre de la
 * zone sur chaque axe, en deçà des 22 px du bord, pour ne pas buter sur les coins arrondis.
 */
function coinsRecouverts(cible: Locator, zone: Zone): Promise<string[]> {
  return cible.evaluate((element, { ecartX, ecartY }) => {
    document.querySelectorAll<HTMLElement>('nextjs-portal').forEach((p) => (p.style.display = 'none'));
    element.scrollIntoView({ block: 'center', inline: 'center' });
    const { x, y, width, height } = element.getBoundingClientRect();
    const [cx, cy] = [x + width / 2 + ecartX, y + height / 2 + ecartY];
    const coins = [
      ['haut-gauche', -15, -15],
      ['haut-droite', 15, -15],
      ['bas-gauche', -15, 15],
      ['bas-droite', 15, 15],
    ] as const;
    return coins
      .filter(([, dx, dy]) => !element.contains(document.elementFromPoint(cx + dx, cy + dy)))
      .map(([nom]) => nom);
  }, zone);
}

/** Parmi les éléments donnés, ceux dont la zone tactile n'atteint pas 44 × 44 px, avec leur taille et les coins perdus. */
export async function zonesTropPetites(cibles: Locator[]): Promise<string[]> {
  const trop_petites: string[] = [];
  for (const cible of cibles) {
    const zone = await zoneTactile(cible);
    const { largeur, hauteur } = zone;
    const coins = await coinsRecouverts(cible, zone);
    if (largeur >= 44 && hauteur >= 44 && coins.length === 0) continue;
    const nom = await cible.evaluate((e) => e.getAttribute('aria-label') ?? e.textContent);
    const perdus = coins.length > 0 ? `, coins recouverts : ${coins.join(', ')}` : '';
    trop_petites.push(`${nom} : ${largeur} × ${hauteur}${perdus}`);
  }
  return trop_petites;
}
