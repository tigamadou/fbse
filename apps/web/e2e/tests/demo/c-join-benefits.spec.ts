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
