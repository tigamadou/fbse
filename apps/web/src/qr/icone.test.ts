import { readFileSync } from 'node:fs';
import path from 'node:path';
import { expect, test } from 'vitest';
import { ENCRE, FOND } from './couleurs';
import { SIGLE } from './sigle';

const FICHIER = path.join(import.meta.dirname, '../app/icon.svg');
const COTE = 32;
const LARGEUR_SIGLE = 26;

/** Le texte complet de app/icon.svg : le sigle en blanc sur un carré anthracite à coins arrondis. */
function construire(): string {
  const echelle = LARGEUR_SIGLE / SIGLE.largeur;
  const gauche = (COTE - LARGEUR_SIGLE) / 2;
  const haut = (COTE - SIGLE.hauteur * echelle) / 2;

  return [
    '<!-- Fichier généré par src/qr/icone.test.ts : le supprimer et relancer les tests pour le régénérer. -->',
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${COTE} ${COTE}">`,
    `  <rect width="${COTE}" height="${COTE}" rx="6" fill="${ENCRE}"/>`,
    `  <path fill="${FOND}" transform="translate(${gauche} ${haut}) scale(${echelle})" d="${SIGLE.d}"/>`,
    '</svg>',
    '',
  ].join('\n');
}

test('le favicon est un tracé, sans police', () => {
  const svg = readFileSync(FICHIER, 'utf8');

  expect(svg).toContain(SIGLE.d);
  expect(svg).not.toContain('<text');
  expect(svg).not.toContain('font-family');
});

// En dernier : quand icon.svg est absent, ce test l'écrit
test('le favicon est le sigle en tracé', async () => {
  await expect(construire()).toMatchFileSnapshot('../app/icon.svg');
});
