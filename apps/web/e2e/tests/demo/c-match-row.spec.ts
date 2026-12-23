import { expect, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';

const ADRESSE = '/demo/composants/c-match-row';

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-match-row');
});

test('le vainqueur est plus gras que le perdant', async ({ page }) => {
  await page.goto(ADRESSE);
  const ligne = page.locator('.c-match-row').first();

  await expect(ligne.locator('.is-winner')).toHaveCSS('font-weight', '700');
  await expect(ligne.locator('.is-loser')).toHaveCSS('font-weight', '400');
});

test('des noms longs ne débordent pas à la largeur courante', async ({ page }) => {
  await page.goto(ADRESSE);

  const debordements = await page
    .locator('.c-match-row')
    .evaluateAll((lignes) => lignes.filter((ligne) => ligne.scrollWidth > ligne.clientWidth).length);

  expect(debordements).toBe(0);
});
