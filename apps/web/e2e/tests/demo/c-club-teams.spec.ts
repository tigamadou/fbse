import { expect, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';
import { zonesTropPetites } from '../../outils/zone-tactile';

const ADRESSE = '/demo/composants/c-club-teams';
const teams = (page: Page, cas: string) => page.locator(`[data-cas="${cas}"] .c-club-teams`);

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-club-teams');
});

test('une colonne, puis deux, puis trois ; même hauteur par rangée', async ({ page }) => {
  await page.goto(ADRESSE);
  const largeur = page.viewportSize()!.width;
  const colonnes = largeur < 768 ? 1 : largeur < 1024 ? 2 : 3;

  for (const cas of ['plusieurs', 'long']) {
    const boites = await teams(page, cas)
      .locator('article')
      .evaluateAll((cartes) => cartes.map((carte) => carte.getBoundingClientRect().toJSON() as DOMRect));
    const rangee = boites.filter(({ y }) => Math.abs(y - boites[0]!.y) < 1);

    expect(rangee, cas).toHaveLength(colonnes);
    expect(new Set(rangee.map(({ height }) => Math.round(height))).size, cas).toBe(1);
  }
});

test('liens d’au moins 44 px', async ({ page }) => {
  await page.goto(ADRESSE);

  const liens = await teams(page, 'plusieurs').getByRole('link').all();
  expect(liens).toHaveLength(4);
  expect(await zonesTropPetites(liens)).toEqual([]);
});

test('une team sans membre n’a aucune ligne d’effectif', async ({ page }) => {
  await page.goto(ADRESSE);
  const carte = teams(page, 'plusieurs').locator('article', { hasText: 'Les Pirogues' });

  await expect(carte.locator('.c-card__ligne')).toHaveText(['Jeu de combat · Cotonou']);
});
