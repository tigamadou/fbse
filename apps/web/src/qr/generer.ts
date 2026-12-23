/** Le seul générateur de QR : l'écran, les téléchargements et les affiches partent de ce SVG. Côté serveur. */
import sharp from 'sharp';
import { encode } from 'uqr';
import { ENCRE, FOND } from './couleurs';
import { SIGLE } from './sigle';

/** Zone de silence, en modules. */
const SILENCE = 4;
/** Part du cadre prise par la pastille : 9 modules sur 37 dans la maquette. */
const PASTILLE = 9 / 37;
/** Côté du fichier SVG, en pixels. */
const COTE = 1024;

/** L'unité du dessin est le module ; l'origine est le premier module du code. */
function dessiner(adresse: string, taille: number): string {
  const { size, data } = encode(adresse, { ecc: 'H', border: 0 });
  const cadre = size + 2 * SILENCE;
  const modules = data.flatMap((ligne, y) => ligne.map((noir, x) => (noir ? `M${x} ${y}h1v1h-1z` : ''))).join('');

  // Plus grand côté impair : avec un code de côté impair, la pastille tombe sur la grille
  const maximum = Math.floor(cadre * PASTILLE);
  const pastille = maximum - ((maximum + 1) % 2);
  const coin = (size - pastille) / 2;

  const echelle = pastille / 2 / SIGLE.largeur;
  const gauche = (size - SIGLE.largeur * echelle) / 2;
  const haut = (size - SIGLE.hauteur * echelle) / 2;

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-SILENCE} ${-SILENCE} ${cadre} ${cadre}" width="${taille}" height="${taille}">`,
    `<rect x="${-SILENCE}" y="${-SILENCE}" width="${cadre}" height="${cadre}" fill="${FOND}"/>`,
    `<path fill="${ENCRE}" shape-rendering="crispEdges" d="${modules}"/>`,
    `<rect class="pastille" x="${coin}" y="${coin}" width="${pastille}" height="${pastille}" rx="0.6" fill="${FOND}"/>`,
    `<path fill="${ENCRE}" transform="translate(${gauche} ${haut}) scale(${echelle})" d="${SIGLE.d}"/>`,
    '</svg>',
  ].join('');
}

/** SVG complet, zone de silence et sigle compris. */
export function qrSvg(adresse: string): string {
  return dessiner(adresse, COTE);
}

/** Le même dessin, rastérisé directement à `taille` pixels de côté. */
export function qrPng(adresse: string, taille: number): Promise<Buffer> {
  return sharp(Buffer.from(dessiner(adresse, taille)))
    .png()
    .toBuffer();
}
