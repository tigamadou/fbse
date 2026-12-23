import { readFileSync } from 'node:fs';
import path from 'node:path';
import { expect, test } from 'vitest';
import { imageDemo } from './images';

const largeurDuFichier = (adresse: string) =>
  Number(/<svg [^>]*width="(\d+)"/.exec(readFileSync(path.join(process.cwd(), 'public', adresse), 'utf8'))?.[1]);

test.each([1, 2, 3, 4, 5] as const)(
  'image %s : chaque déclinaison désigne un fichier de public/ aux dimensions annoncées',
  (numero) => {
    const { declinaisons, adresse, partage, largeur, hauteur } = imageDemo(numero);

    expect(declinaisons.map((d) => d.largeur)).toEqual([480, 768, 1200]);
    for (const declinaison of declinaisons) {
      expect(largeurDuFichier(declinaison.adresse)).toBe(declinaison.largeur);
    }
    expect([largeur, hauteur]).toEqual([1200, 675]);
    expect([adresse, partage]).toEqual([declinaisons[2]?.adresse, declinaisons[2]?.adresse]);
  },
);

test('les images 4 et 5 reprennent les motifs 1 et 2', () => {
  expect(imageDemo(4)).toEqual(imageDemo(1));
  expect(imageDemo(5)).toEqual(imageDemo(2));
});
