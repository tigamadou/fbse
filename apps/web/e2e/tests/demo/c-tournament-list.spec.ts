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

test('à partir de 768 px, une ligne sans lieu n’a qu’une rangée : nom et statut à la même hauteur', async ({
  page,
}) => {
  test.skip(page.viewportSize()!.width < 768, 'grand écran seulement');
  await page.goto(ADRESSE);
  const toutes = lignes(page, 'long');
  await expect(toutes).toHaveCount(2);

  for (const ligne of await toutes.all()) {
    const milieu = async (classe: string) => {
      const { y, height } = await boite(ligne.locator(`.c-tournament-list__${classe}`));
      return y + height / 2;
    };

    expect(Math.abs((await milieu('nom')) - (await milieu('statut')))).toBeLessThanOrEqual(1);
  }
});

test('sous 768 px, une période n’a pas de point et le lieu prend sa propre ligne', async ({ page }) => {
  test.skip(page.viewportSize()!.width >= 768, 'petit écran seulement');
  await page.goto(ADRESSE);
  const point = (rang: number) =>
    lignes(page, 'a-venir')
      .nth(rang)
      .locator('.c-tournament-list__date')
      .evaluate((e) => getComputedStyle(e, '::after').content);
  const periode = lignes(page, 'a-venir').nth(2);
  const date = await boite(periode.locator('.c-tournament-list__date'));
  const lieu = await boite(periode.locator('.c-tournament-list__lieu'));

  expect(await point(0)).toBe('"·"');
  expect(await point(2)).toBe('none');
  expect(lieu.y).toBeGreaterThanOrEqual(date.y + date.height);
});

test('sous 768 px, le point d’une date seule ne reste pas en fin de ligne devant un lieu long', async ({ page }) => {
  test.skip(page.viewportSize()!.width >= 768, 'petit écran seulement');
  await page.goto(ADRESSE);
  const ligne = lignes(page, 'lieu-long');
  const date = await boite(ligne.locator('.c-tournament-list__date'));
  const lieu = await boite(ligne.locator('.c-tournament-list__lieu'));

  // Le lieu est bien long : il prend plusieurs lignes
  expect(lieu.height).toBeGreaterThan(date.height * 1.5);
  // Il commence à côté de la date, donc après le point, et non à la ligne suivante
  expect(lieu.y).toBeLessThan(date.y + date.height);
  expect(lieu.x).toBeGreaterThan(date.x + date.width);
});
