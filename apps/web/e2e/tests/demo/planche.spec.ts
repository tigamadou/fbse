import { expect, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';

const ADRESSE = '/demo/composants/planche';

test('la planche passe en français et en anglais', async ({ page }, info) => {
  await verifierDemo(page, info, 'planche');
});

test('la planche n’est pas indexée', async ({ page }) => {
  await page.goto(ADRESSE);

  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
});

test('les libellés de la grille des boutons tiennent sur une ligne', async ({ page }) => {
  await page.goto(ADRESSE);
  const hauteurs = await page.locator('[data-etat] button').evaluateAll((boutons) => boutons.map((b) => b.clientHeight));

  expect(hauteurs).toEqual(Array(12).fill(hauteurs[0]));
  expect(hauteurs[0]).toBeLessThanOrEqual(44);
});
