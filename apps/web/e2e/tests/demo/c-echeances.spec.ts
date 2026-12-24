import { expect, type Locator, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';

const ADRESSE = '/demo/composants/c-echeances';
const boite = async (cible: Locator) => (await cible.boundingBox())!;

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-echeances');
});

test('avec les sélections, la date est à gauche ; sans, au-dessus', async ({ page }) => {
  await page.goto(ADRESSE);
  const ligne = (classe: string) => page.locator(`${classe} .c-echeances__ligne`).first();

  const avec = ligne('.c-echeances--selections');
  const date = await boite(avec.locator('.c-echeances__date'));
  const nom = await boite(avec.locator('.c-echeances__nom'));
  expect(date.x + date.width).toBeLessThanOrEqual(nom.x);

  const sans = ligne('.c-echeances:not(.c-echeances--selections)');
  const dateAuDessus = await boite(sans.locator('.c-echeances__date'));
  expect(dateAuDessus.y + dateAuDessus.height).toBeLessThanOrEqual((await boite(sans.locator('.c-echeances__nom'))).y);
});

test('la date commence par une majuscule', async ({ page }) => {
  await page.goto(ADRESSE);
  const date = page.locator('.c-echeances__date').first();

  expect(await date.evaluate((e) => getComputedStyle(e, '::first-letter').textTransform)).toBe('uppercase');
});
