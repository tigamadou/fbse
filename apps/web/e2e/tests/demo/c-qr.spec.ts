import { expect, type Page, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { prepareZXingModule, readBarcodes } from 'zxing-wasm/reader';
import { verifierDemo } from '../../outils/demo';

const ADRESSE = '/demo/composants/c-qr';

// Par défaut, la bibliothèque télécharge son wasm d'un CDN
const wasm = createRequire(import.meta.url).resolve('zxing-wasm/reader/zxing_reader.wasm');
prepareZXingModule({ overrides: { wasmBinary: new Uint8Array(readFileSync(wasm)).buffer } });

/** Photographie le QR d'un exemple, le lit, et compare au lien écrit dessous. */
async function lireAffiche(page: Page, exemple: string, largeur: number): Promise<void> {
  const bloc = page.locator(`[data-exemple="${exemple}"]`);
  const qr = bloc.locator('.c-qr');
  await expect(qr).toBeVisible();
  expect((await qr.boundingBox())?.width).toBe(largeur);

  // Le badge de développement de Next, fixe en bas de fenêtre, peut recouvrir le code
  const image = await qr.screenshot({ style: 'nextjs-portal { display: none }' });
  const [resultat] = await readBarcodes(image, { formats: ['QRCode'], tryHarder: true });

  expect(resultat?.text).toMatch(/^https?:\/\//);
  await expect(bloc.locator('.p-demo-qr__lien')).toHaveText(resultat!.text.replace(/^https?:\/\//, ''));
}

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-qr');
});

test('les QR affichés se lisent à 120, 200 et 240 px', async ({ page }) => {
  await page.goto(ADRESSE);

  for (const taille of [120, 200, 240]) await lireAffiche(page, `${taille}`, taille);
});

test('le code de 16 caractères se lit', async ({ page }) => {
  await page.goto(ADRESSE);

  await lireAffiche(page, 'long', 240);
});

test('un conteneur plus étroit que sa taille réduit le code, qui se lit encore', async ({ page }) => {
  await page.goto(ADRESSE);
  const bloc = page.locator('[data-exemple="240"]');
  await bloc.evaluate((e: HTMLElement) => (e.style.width = '160px'));

  const qr = (await bloc.locator('.c-qr').boundingBox())!;
  expect([qr.width, qr.height]).toEqual([160, 160]);
  const svg = (await bloc.locator('.c-qr svg').boundingBox())!;
  expect(svg.x).toBeGreaterThanOrEqual(qr.x);
  expect(svg.y).toBeGreaterThanOrEqual(qr.y);
  expect(svg.x + svg.width).toBeLessThanOrEqual(qr.x + qr.width);
  expect(svg.y + svg.height).toBeLessThanOrEqual(qr.y + qr.height);
  await lireAffiche(page, '240', 160);
});

test('reste noir sur blanc sur fond sombre', async ({ page }) => {
  await page.goto(ADRESSE);

  await expect(page.locator('[data-exemple="sombre"] .c-qr')).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  await lireAffiche(page, 'sombre', 240);
});

test('porte un nom lisible', async ({ page }) => {
  await page.goto(ADRESSE);

  await expect(page.getByRole('img', { name: /^QR code vers .*\/d\/otk3$/ }).first()).toBeVisible();
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('le QR est là et se lit', async ({ page }) => {
    await page.goto(ADRESSE);

    await lireAffiche(page, '200', 200);
  });
});

test('le favicon est servi', async ({ page, request }) => {
  await page.goto(ADRESSE);
  const lien = page.locator('link[rel="icon"][type="image/svg+xml"]');
  await expect(lien).toHaveCount(1);
  const adresse = (await lien.getAttribute('href'))!;
  expect(adresse).toMatch(/^\/icon\.svg/);

  const reponse = await request.get(adresse, { maxRedirects: 0 });

  expect(reponse.status()).toBe(200);
  expect(reponse.headers()['content-type']).toContain('image/svg+xml');
});
