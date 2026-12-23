import { statSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { expect, test } from 'vitest';
import { PHOTO_PRESENTATION } from './presentation';

const fichier = (adresse: string) => path.join(import.meta.dirname, '../../../public', adresse);

test('les déclinaisons de la présentation existent, aux largeurs annoncées', async () => {
  expect(PHOTO_PRESENTATION.declinaisons.map(({ largeur }) => largeur)).toEqual([480, 768, 1200, 1920]);
  for (const { largeur, adresse } of PHOTO_PRESENTATION.declinaisons) {
    expect((await sharp(fichier(adresse)).metadata()).width).toBe(largeur);
  }

  const pleine = await sharp(fichier(PHOTO_PRESENTATION.adresse)).metadata();
  expect(pleine.width).toBe(PHOTO_PRESENTATION.largeur);
  expect(pleine.height).toBe(PHOTO_PRESENTATION.hauteur);
});

test("jusqu'à 1200 px, chaque déclinaison pèse 120 Ko au plus", () => {
  const legeres = PHOTO_PRESENTATION.declinaisons.filter(({ largeur }) => largeur <= 1200);

  expect(legeres).toHaveLength(3);
  for (const { adresse } of legeres) {
    expect(statSync(fichier(adresse)).size).toBeLessThanOrEqual(120 * 1024);
  }
});
