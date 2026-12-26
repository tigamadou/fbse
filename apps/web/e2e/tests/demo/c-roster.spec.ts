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

test('le nom est sous le pseudo, hors du lien', async ({ page }) => {
  await page.goto(ADRESSE);
  const carte = exemple(page, 'complet').locator('li').first();
  const nom = carte.locator('.c-roster__nom');
  await expect(nom).toHaveText('Afi Houessou');
  await expect(nom).toHaveCSS('color', 'rgb(74, 74, 74)');
  const pseudo = await boite(carte.locator('.c-roster__pseudo'));

  expect((await boite(nom)).y).toBeGreaterThanOrEqual(pseudo.y + pseudo.height - 1);
  await expect(carte.getByRole('link')).toHaveAccessibleName('Nova_Test');
});

test('un nom de 121 caractères reste dans la carte', async ({ page }) => {
  await page.goto(ADRESSE);
  const carte = exemple(page, 'long').locator('li').first();

  expect((await carte.locator('.c-roster__nom').textContent())!).toHaveLength(121);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(
    0,
  );
  expect(await carte.evaluate((e) => e.scrollWidth - e.clientWidth)).toBe(0);
});
