import { expect, type Locator, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';

const ADRESSE = '/demo/composants/c-partner-grid';
const niveau = (page: Page, cle: string) => page.locator(`[data-cas="niveaux"] .c-partner-grid__niveau--${cle}`);
const colonnes = async (cibles: Locator) =>
  new Set(await cibles.evaluateAll((tous) => tous.map((e) => Math.round(e.getBoundingClientRect().x)))).size;
const avecLogo = (page: Page) => page.locator('[data-cas="niveaux"] a.c-partner-grid__carte:has(.c-photo)').first();

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-partner-grid');
});

test('colonnes selon la largeur', async ({ page }) => {
  await page.goto(ADRESSE);
  const largeur = page.viewportSize()!.width;
  const etroites = largeur < 768 ? 2 : 3;
  const larges = largeur < 768 ? 2 : largeur < 1024 ? 3 : 4;

  for (const [cle, attendu] of [
    ['institutions', etroites],
    ['federations', etroites],
    ['officiels', larges],
    ['locaux', larges],
  ] as const) {
    expect(await colonnes(niveau(page, cle).locator('li')), cle).toBe(attendu);
  }
});

test('le logo est gris, en couleur au survol', async ({ page }) => {
  await page.goto(ADRESSE);
  const logo = avecLogo(page).locator('.c-photo');
  await expect(logo).toHaveCSS('filter', 'grayscale(1)');

  await avecLogo(page).hover();

  await expect(logo).toHaveCSS('filter', 'none');
});

test('en couleur au focus clavier', async ({ page }) => {
  await page.goto(ADRESSE);
  const carte = avecLogo(page);
  await expect(carte.locator('.c-photo')).toHaveCSS('filter', 'grayscale(1)');

  // Après une touche, le focus posé par le test reste « visible »
  await page.keyboard.press('Tab');
  await carte.focus();

  await expect(carte.locator('.c-photo')).toHaveCSS('filter', 'none');
});

test('aucun nom ne sort de sa carte', async ({ page }) => {
  await page.goto(ADRESSE);
  const cartes = page.locator('[data-cas="long"] .c-partner-grid__carte');
  await expect(cartes).not.toHaveCount(0);

  for (const carte of await cartes.all()) {
    expect(await carte.evaluate((e) => e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(0);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(
    0,
  );
});

test('les emplacements d’un niveau ont la hauteur attendue', async ({ page }) => {
  await page.goto(ADRESSE);
  const large = page.viewportSize()!.width >= 768;

  for (const [cle, hauteur] of [
    ['institutions', 96],
    ['federations', 80],
    ['officiels', 72],
    ['locaux', 64],
  ] as const) {
    const zone = niveau(page, cle).locator('div.c-partner-grid__zone').first();
    expect((await zone.boundingBox())!.height, cle).toBe(large ? hauteur : 56);
  }
});
