/** La vue du tableau : un point du tableau (x, y) est à l'écran en (x × z + vue.x, y × z + vue.y). */
export type Vue = { x: number; y: number; z: number };
export type Point = { x: number; y: number };
export type Taille = { largeur: number; hauteur: number };
export type Rectangle = Point & Taille;
export type Limites = { min: number; max: number };

const ZOOM_MIN = 0.4;
const ZOOM_MAX = 1.6;
/** Ce qui reste du tableau dans le cadre quand on le pousse dehors. */
const RESTE = 96;
const MARGE = 16;

const borner = (valeur: number, min: number, max: number) => Math.min(max, Math.max(min, valeur));

/** Tout le tableau, centré avec une marge ; jamais agrandi au-delà de sa taille réelle. */
export function ajuster(contenu: Taille, cadre: Taille): Vue {
  if (!contenu.largeur || !contenu.hauteur || !cadre.largeur || !cadre.hauteur) return { x: 0, y: 0, z: 1 };
  const place = { largeur: cadre.largeur - 2 * MARGE, hauteur: cadre.hauteur - 2 * MARGE };
  const z = Math.min(1, place.largeur / contenu.largeur, place.hauteur / contenu.hauteur);
  return { x: (cadre.largeur - contenu.largeur * z) / 2, y: (cadre.hauteur - contenu.hauteur * z) / 2, z };
}

export function limites(contenu: Taille, cadre: Taille): Limites {
  return { min: Math.min(ZOOM_MIN, ajuster(contenu, cadre).z), max: ZOOM_MAX };
}

/** Rend la même vue en butée. */
export function zoomer(vue: Vue, facteur: number, point: Point, { min, max }: Limites): Vue {
  const z = borner(vue.z * facteur, min, max);
  if (z === vue.z) return vue;
  const rapport = z / vue.z;
  return { x: point.x - (point.x - vue.x) * rapport, y: point.y - (point.y - vue.y) * rapport, z };
}

export function deplacer(vue: Vue, dx: number, dy: number, contenu: Taille, cadre: Taille): Vue {
  return {
    x: borner(vue.x + dx, RESTE - contenu.largeur * vue.z, cadre.largeur - RESTE),
    y: borner(vue.y + dy, RESTE - contenu.hauteur * vue.z, cadre.hauteur - RESTE),
    z: vue.z,
  };
}

/** Le moindre déplacement qui met le rectangle dans le cadre ; la même vue s'il y est déjà. */
export function montrer(vue: Vue, rectangle: Rectangle, cadre: Taille): Vue {
  const axe = (decalage: number, position: number, longueur: number, place: number) => {
    const debut = position * vue.z + decalage;
    const fin = debut + longueur * vue.z;
    if (debut >= MARGE && fin <= place - MARGE) return decalage;
    // Plus grand que le cadre : c'est le début qui compte
    if (debut < MARGE || longueur * vue.z > place - 2 * MARGE) return MARGE - position * vue.z;
    return place - MARGE - (position + longueur) * vue.z;
  };
  const x = axe(vue.x, rectangle.x, rectangle.largeur, cadre.largeur);
  const y = axe(vue.y, rectangle.y, rectangle.hauteur, cadre.hauteur);

  return x === vue.x && y === vue.y ? vue : { x, y, z: vue.z };
}
