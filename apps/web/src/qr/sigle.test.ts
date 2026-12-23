import { create } from 'fontkit';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { expect, test } from 'vitest';

const POLICE = path.join(import.meta.dirname, '../../public/fonts/Rajdhani-700.woff2');
const TEXTE = 'FBSE';
/** Maquette QR.dc.html : letter-spacing .04em. */
const APPROCHE = 0.04;

function lirePolice() {
  const police = create(readFileSync(POLICE));
  if ('fonts' in police) throw new Error('Collection de polices inattendue');
  return police;
}

const arrondir = (valeur: number) => Math.round(valeur * 100) / 100;

/** Le texte complet de sigle.ts : glyphes placés à leur avance, axe y retourné, boîte ramenée à l'origine. */
function construire(): string {
  const police = lirePolice();
  const { glyphs, positions } = police.layout(TEXTE);
  let avance = 0;
  const traces = glyphs.map((glyphe, i) => {
    const { xAdvance, xOffset, yOffset } = positions[i]!;
    const trace = glyphe.path.translate(avance + xOffset, yOffset).scale(1, -1);
    avance += xAdvance + APPROCHE * police.unitsPerEm;
    return trace;
  });
  const boites = traces.map((trace) => trace.bbox);
  const gauche = Math.min(...boites.map((b) => b.minX));
  const haut = Math.min(...boites.map((b) => b.minY));
  const d = traces.map((trace) => trace.translate(-gauche, -haut).toSVG()).join('');

  return [
    '// Fichier généré par sigle.test.ts à partir de Rajdhani 700 : ne pas le modifier à la main.',
    '// Pour le régénérer, le supprimer puis lancer : make test-cible T=apps/web/src/qr',
    '',
    '/** Sigle « FBSE » en tracé : unités de la police, origine en haut à gauche de sa boîte, y vers le bas. */',
    'export const SIGLE = {',
    `  largeur: ${arrondir(Math.max(...boites.map((b) => b.maxX)) - gauche)},`,
    `  hauteur: ${arrondir(Math.max(...boites.map((b) => b.maxY)) - haut)},`,
    `  d: '${d}',`,
    '};',
    '',
  ].join('\n');
}

test('la police lue est bien Rajdhani Bold', () => {
  const police = lirePolice();
  const { glyphs } = police.layout(TEXTE);

  expect(police.familyName).toContain('Rajdhani');
  expect(police.subfamilyName).toBe('Bold');
  expect(glyphs).toHaveLength(4);
  expect(glyphs.map((g) => g.id)).not.toContain(0);
});

test('le tracé tient dans sa boîte', async () => {
  const { SIGLE } = await import('./sigle');

  expect(SIGLE.largeur / SIGLE.hauteur).toBeGreaterThan(1.5);
  expect(SIGLE.largeur / SIGLE.hauteur).toBeLessThan(5);
  expect(SIGLE.d).toMatch(/^M/);
  expect(SIGLE.d).not.toContain('-');
});

// En dernier : quand sigle.ts est absent, ce test l'écrit
test('le tracé versionné est celui de Rajdhani 700', async () => {
  await expect(construire()).toMatchFileSnapshot('./sigle.ts');
});
