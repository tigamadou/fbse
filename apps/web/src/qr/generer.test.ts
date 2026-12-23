import sharp from 'sharp';
import { encode } from 'uqr';
import { describe, expect, test } from 'vitest';
import { ENCRE, FOND } from './couleurs';
import { lireQr } from './decoder-test';
import { qrPng, qrSvg } from './generer';
import { SIGLE } from './sigle';

const ADRESSES = [
  'https://fbse.bj/t/otk3',
  'http://localhost:3419/d/otk3',
  // Code de 16 caractères, le plus dense
  'https://fbse.bj/t/abcdefghij-12345',
  'https://fbse.bj/k/tkc/wa',
];

const modules = (adresse: string) => encode(adresse, { ecc: 'H', border: 0 }).size;
const rasteriser = (svg: string) => sharp(Buffer.from(svg));

/** PNG à 10 px par module, zone de silence comprise, et lecture d'un pixel. */
async function pixels(adresse: string) {
  const cote = (modules(adresse) + 8) * 10;
  const { data, info } = await sharp(await qrPng(adresse, cote))
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const couleur = (x: number, y: number) => {
    const debut = (y * info.width + x) * info.channels;
    return `#${data.subarray(debut, debut + 3).toString('hex')}`;
  };

  return { cote, couleur };
}

describe.each(ADRESSES)('%s', (adresse) => {
  test.each([120, 200, 240])('le SVG rastérisé à %i px se lit', async (taille) => {
    const png = await rasteriser(qrSvg(adresse)).resize(taille).png().toBuffer();

    expect(await lireQr(png)).toEqual({ texte: adresse, correction: 'H' });
  });

  test('le fichier SVG se lit tel quel', async () => {
    const png = await rasteriser(qrSvg(adresse)).png().toBuffer();

    expect(await lireQr(png)).toEqual({ texte: adresse, correction: 'H' });
  });

  test('le PNG de 1024 px se lit', async () => {
    const png = await qrPng(adresse, 1024);

    expect(await sharp(png).metadata()).toMatchObject({ format: 'png', width: 1024, height: 1024 });
    expect(await lireQr(png)).toEqual({ texte: adresse, correction: 'H' });
  });

  test('la zone de silence fait 4 modules', async () => {
    const n = modules(adresse);
    const { cote, couleur } = await pixels(adresse);
    const encreAuBord: string[] = [];
    for (let long = 0; long < cote; long++) {
      for (let marge = 0; marge < 40; marge++) {
        const oppose = cote - 1 - marge;
        const bords = [couleur(long, marge), couleur(long, oppose), couleur(marge, long), couleur(oppose, long)];
        if (bords.some((teinte) => teinte !== FOND)) encreAuBord.push(`${long}, ${marge}`);
      }
    }

    expect(qrSvg(adresse)).toContain(`viewBox="-4 -4 ${n + 8} ${n + 8}"`);
    expect(encreAuBord).toEqual([]);
  });

  test('le premier module est à 4 modules du bord', async () => {
    const { couleur } = await pixels(adresse);

    expect(couleur(45, 45)).toBe(ENCRE);
  });

  test('la pastille couvre au plus 20 % du code, au centre et sur la grille', () => {
    const n = modules(adresse);
    const [, x, y, cote, hauteur] = /<rect class="pastille" x="(\d+)" y="(\d+)" width="(\d+)" height="(\d+)"/
      .exec(qrSvg(adresse))!
      .map(Number) as [number, number, number, number, number];

    expect(cote % 2).toBe(1);
    expect(hauteur).toBe(cote);
    expect(cote).toBeLessThanOrEqual(((n + 8) * 9) / 37);
    expect(cote ** 2 / n ** 2).toBeLessThanOrEqual(0.2);
    expect([x + cote / 2, y + cote / 2]).toEqual([n / 2, n / 2]);
  });
});

test('le sigle est un tracé, sans police', () => {
  const svg = qrSvg(ADRESSES[0]!);

  expect(svg).toContain(SIGLE.d);
  expect(svg).not.toContain('<text');
  expect(svg).not.toContain('font-family');
});

test('deux couleurs seulement', () => {
  const couleurs = [...qrSvg(ADRESSES[0]!).matchAll(/fill="([^"]*)"/g)].map((trouve) => trouve[1]);

  expect(new Set(couleurs)).toEqual(new Set([ENCRE, FOND]));
});

test("l'adresse n'est jamais recopiée dans le balisage", () => {
  const svg = qrSvg('https://fbse.bj/"><script>');

  expect(svg).not.toContain('<script');
  expect(svg).not.toContain('fbse.bj');
});
