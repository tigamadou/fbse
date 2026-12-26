import { expect, type Locator, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';
import { zonesTropPetites } from '../../outils/zone-tactile';

const ADRESSE = '/demo/composants/c-roster';
const exemple = (page: Page, cas: string) => page.locator(`[data-cas="${cas}"] .c-roster`);
const boite = async (cible: Locator) => (await cible.boundingBox())!;

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-roster');
});

test('un pseudo de 40 caractères ne déborde pas', async ({ page }) => {
  await page.goto(ADRESSE);
  const carte = exemple(page, 'long').locator('li').first();

  await expect(carte).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(
    0,
  );
  expect(await carte.evaluate((e) => e.scrollWidth - e.clientWidth)).toBe(0);
});

test('une, deux puis quatre colonnes', async ({ page }) => {
  await page.goto(ADRESSE);
  const cartes = await exemple(page, 'complet').locator('li').all();
  const hauts = await Promise.all(cartes.map(async (carte) => (await boite(carte)).y));
  const largeur = page.viewportSize()!.width;

  expect(hauts.filter((y) => y === hauts[0])).toHaveLength(largeur >= 1024 ? 4 : largeur >= 768 ? 2 : 1);
});

test('toute la carte mène au profil', async ({ page }) => {
  await page.goto(ADRESSE);
  const carte = exemple(page, 'complet').locator('li').first();
  const { height } = await boite(carte);

  await carte.click({ position: { x: 10, y: height - 4 } });
  await expect(page).toHaveURL(/\/demo\/composants$/);
});

test('liens de 44 px', async ({ page }) => {
  await page.goto(ADRESSE);
  const liens = await exemple(page, 'complet').getByRole('link').all();

  expect(liens).toHaveLength(4);
  expect(await zonesTropPetites(liens)).toEqual([]);
});
