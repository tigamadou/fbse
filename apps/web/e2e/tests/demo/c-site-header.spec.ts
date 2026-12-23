import { expect, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';

const ADRESSE = '/demo/composants/c-site-header';

// Le premier en-tête de la page est le complet ; le suivant, dans un exemple, suit le registre réel
const entete = (page: Page) => page.locator('header.c-site-header').first();
const debordement = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-site-header');
  await page.goto(ADRESSE);
  await entete(page).screenshot({ path: `resultats/captures/site-header-${info.project.name}.png` });
});

test('à 1279 px : 56 px de haut, liens et compte masqués', async ({ page }) => {
  await page.setViewportSize({ width: 1279, height: 800 });
  await page.goto(ADRESSE);

  expect((await entete(page).locator('.c-site-header__barre').boundingBox())?.height).toBe(56);
  await expect(entete(page).locator('.c-site-header__nav')).toBeHidden();
  await expect(entete(page).locator('.c-site-header__compte')).toBeHidden();
});

test('à 1280 px : 72 px de haut, sept liens visibles', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(ADRESSE);

  expect((await entete(page).locator('.c-site-header__barre').boundingBox())?.height).toBe(72);
  await expect(entete(page).getByRole('navigation').getByRole('link')).toHaveCount(7);
  for (const lien of await entete(page).getByRole('navigation').getByRole('link').all()) {
    await expect(lien).toBeVisible();
  }
});

test('aucun débordement à 768, 1024, 1279 et 1280 px en FR et en EN', async ({ page }) => {
  for (const adresse of [ADRESSE, `/en${ADRESSE}`]) {
    for (const width of [768, 1024, 1279, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(adresse);

      expect(await debordement(page), `${adresse} à ${width}`).toBe(0);
    }
  }
  const creer = await entete(page).getByRole('link', { name: 'Create an account' }).boundingBox();
  expect(creer && creer.x + creer.width).toBeLessThanOrEqual(1280);
});
