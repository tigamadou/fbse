import { expect, type Locator, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';

const ADRESSE = '/demo/composants/c-podium';

const boite = async (element: Locator) => (await element.boundingBox())!;

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-podium');
});

test('à l’écran le 2e est à gauche du 1er, le 3e à droite', async ({ page }) => {
  await page.goto(ADRESSE);
  const podium = page.locator('.c-podium').first();
  const [premier, deuxieme, troisieme] = await Promise.all(
    [1, 2, 3].map((rang) => boite(podium.locator(`.c-podium__rang--${rang}`))),
  );

  expect(deuxieme!.x).toBeLessThan(premier!.x);
  expect(troisieme!.x).toBeGreaterThan(premier!.x);
});

test('le DOM se lit 1, 2, 3', async ({ page }) => {
  await page.goto(ADRESSE);

  await expect(page.locator('.c-podium').first().locator(':scope > li .c-podium__numero .u-sr-only')).toHaveText([
    '1er',
    '2e',
    '3e',
  ]);
});

test('un podium à un seul rang est centré', async ({ page }) => {
  await page.goto(ADRESSE);
  // Troisième exemple de la page
  const podium = page.locator('.c-podium').nth(2);
  await expect(podium.locator(':scope > li')).toHaveCount(1);
  const cadre = await boite(podium);
  const colonne = await boite(podium.locator(':scope > li'));

  expect(Math.abs(colonne.x + colonne.width / 2 - (cadre.x + cadre.width / 2))).toBeLessThan(1);
});

test('aucun nom ne déborde et chaque lien offre 44 px de haut', async ({ page }) => {
  await page.goto(ADRESSE);

  const debordements = await page
    .locator('.c-podium__rang')
    .evaluateAll((colonnes) => colonnes.filter((colonne) => colonne.scrollWidth > colonne.clientWidth).length);
  expect(debordements).toBe(0);
  for (const lien of await page.locator('a.c-podium__nom').all()) {
    expect((await boite(lien)).height).toBeGreaterThanOrEqual(44);
  }
});
