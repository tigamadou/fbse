import { expect, type Locator, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';
import { zonesTropPetites } from '../../outils/zone-tactile';

const ADRESSE = '/demo/composants/c-tournament-list';
const lignes = (page: Page, cas: string) => page.locator(`[data-cas="${cas}"] .c-tournament-list__ligne`);
const boite = async (cible: Locator) => (await cible.boundingBox())!;

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-tournament-list');
});

test('les liens offrent 44 px', async ({ page }) => {
  await page.goto(ADRESSE);

  expect(await zonesTropPetites(await lignes(page, 'a-venir').all())).toEqual([]);
});

test('la date passe à gauche du nom à partir de 768 px, sous lui en dessous', async ({ page }) => {
  await page.goto(ADRESSE);
  const ligne = lignes(page, 'a-venir').first();
  const nom = await boite(ligne.locator('.c-tournament-list__nom'));
  const date = await boite(ligne.locator('.c-tournament-list__date'));

  if (page.viewportSize()!.width >= 768) expect(date.x + date.width).toBeLessThanOrEqual(nom.x);
  else expect(date.y).toBeGreaterThanOrEqual(nom.y + nom.height);
});

test('une carte passée montre la date au-dessus du nom', async ({ page }) => {
  await page.goto(ADRESSE);
  const carte = lignes(page, 'passes').first();
  const nom = await boite(carte.locator('.c-tournament-list__nom'));
  const date = await boite(carte.locator('.c-tournament-list__date'));

  expect(date.y + date.height).toBeLessThanOrEqual(nom.y);
});

test('de longs noms ne débordent pas', async ({ page }) => {
  await page.goto(`/en${ADRESSE}`);
  await expect(lignes(page, 'long').first()).toBeVisible();

  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(
    0,
  );
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('les liens sont là', async ({ page }) => {
    await page.goto(ADRESSE);

    await expect(page.locator('[data-cas="a-venir"]').getByRole('link')).toHaveCount(3);
  });
});
