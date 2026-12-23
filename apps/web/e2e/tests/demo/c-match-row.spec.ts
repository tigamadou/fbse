import { expect, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';

const ADRESSE = '/demo/composants/c-match-row';

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-match-row');
});

test('le vainqueur se lit par la graisse, jamais par la couleur', async ({ page }) => {
  await page.goto(ADRESSE);

  // Première ligne : vainqueur à gauche ; seconde : à droite
  for (const [rang, camp] of [
    [0, 1],
    [1, 2],
  ] as const) {
    const ligne = page.locator('.c-match-row').nth(rang);
    const vainqueur = ligne.locator('.is-winner');
    const perdant = ligne.locator('.is-loser');

    await expect(vainqueur).toHaveClass(new RegExp(`c-match-row__camp--${camp}\\b`));
    await expect(vainqueur).toHaveCSS('font-weight', '700');
    await expect(vainqueur).toHaveCSS('color', 'rgb(20, 20, 20)');
    await expect(perdant).toHaveCSS('font-weight', '400');
    await expect(perdant).toHaveCSS('color', 'rgb(106, 106, 106)');
  }
});

test('des noms longs ne débordent pas à la largeur courante', async ({ page }) => {
  await page.goto(ADRESSE);

  const debordements = await page
    .locator('.c-match-row')
    .evaluateAll((lignes) => lignes.filter((ligne) => ligne.scrollWidth > ligne.clientWidth).length);

  expect(debordements).toBe(0);
});
