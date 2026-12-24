import { expect, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';
import { zonesTropPetites } from '../../outils/zone-tactile';

const ADRESSE = '/demo/composants/c-join-benefits';
const bloc = (page: Page) => page.locator('[data-cas="deux"] .c-join-benefits');

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-join-benefits');
});

test('« En savoir plus » est visible à partir de 1024 px seulement', async ({ page }) => {
  await page.goto(ADRESSE);
  const bouton = bloc(page).locator('a[href="#en-savoir-plus"]');

  await expect(bloc(page).locator('a[href="#rejoindre"]')).toBeVisible();
  if (page.viewportSize()!.width < 1024) await expect(bouton).toBeHidden();
  else await expect(bouton).toBeVisible();
});

test('en mobile le bouton suit la liste, en bureau il est dans la colonne de gauche', async ({ page }) => {
  await page.goto(ADRESSE);
  const liste = (await bloc(page).locator('.c-join-benefits__liste').boundingBox())!;
  const bouton = (await bloc(page).locator('a[href="#rejoindre"]').boundingBox())!;

  if (page.viewportSize()!.width < 1024) expect(bouton.y).toBeGreaterThanOrEqual(liste.y + liste.height);
  else expect(bouton.x + bouton.width).toBeLessThanOrEqual(liste.x);
});

test('les boutons font au moins 44 px', async ({ page }) => {
  await page.goto(ADRESSE);
  const boutons = bloc(page).locator('.c-button').filter({ visible: true });

  await expect(boutons.first()).toBeVisible();
  expect(await zonesTropPetites(await boutons.all())).toEqual([]);
});

test('l’icône d’un avantage est à gauche du titre en mobile, au-dessus dès 768 px', async ({ page }) => {
  await page.goto(ADRESSE);
  const avantage = bloc(page).locator('.c-join-benefits__avantage').first();
  const icone = (await avantage.locator('.c-join-benefits__icone').boundingBox())!;
  const titre = (await avantage.locator('.c-join-benefits__nom').boundingBox())!;

  if (page.viewportSize()!.width < 768) expect(icone.x + icone.width).toBeLessThanOrEqual(titre.x);
  else expect(icone.y + icone.height).toBeLessThanOrEqual(titre.y);
});

test('le titre est à la taille d’un titre de page, sauf à 1024 px où la colonne est trop étroite', async ({ page }) => {
  await page.goto(ADRESSE);
  const titre = bloc(page).locator('h2.c-join-benefits__titre');
  const { width } = page.viewportSize()!;

  await expect(titre).toHaveCSS('font-size', width < 1024 ? '34px' : width < 1280 ? '48px' : '56px');
});

test('aucun mot du titre n’est coupé, en français et en anglais', async ({ page }) => {
  for (const prefixe of ['', '/en']) {
    await page.goto(`${prefixe}${ADRESSE}`);
    await page.evaluate(() => document.fonts.ready);
    const coupes = await bloc(page)
      .locator('.c-join-benefits__titre')
      .evaluate((titre) => {
        const texte = titre.firstChild as Text;
        return Array.from(texte.data.matchAll(/\S+/g)).flatMap((mot) => {
          const etendue = document.createRange();
          etendue.setStart(texte, mot.index);
          etendue.setEnd(texte, mot.index + mot[0].length);
          return etendue.getClientRects().length > 1 ? [mot[0]] : [];
        });
      });

    expect(coupes, prefixe || '/fr').toEqual([]);
  }
});

test('dès 1440 px, 64 px séparent l’introduction de 380 px et la grille', async ({ page }) => {
  test.skip(page.viewportSize()!.width < 1440, 'colonnes de la maquette sur écran large');
  await page.goto(ADRESSE);
  const intro = (await bloc(page).locator('.c-join-benefits__intro').boundingBox())!;
  const liste = (await bloc(page).locator('.c-join-benefits__liste').boundingBox())!;

  expect(intro.width).toBeCloseTo(380, 0);
  expect(liste.x - (intro.x + intro.width)).toBeCloseTo(64, 0);
});
