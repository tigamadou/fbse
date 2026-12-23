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

test('dans un parent commun, seule la dernière ligne n’a pas de filet', async ({ page }) => {
  await page.goto(ADRESSE);
  const lignes = page.locator('.c-match-row');

  await expect(lignes.nth(0)).toHaveCSS('border-bottom-width', '1px');
  await expect(lignes.nth(1)).toHaveCSS('border-bottom-width', '0px');
});

test('en liste, une ligne par élément, seule la dernière n’a pas de filet', async ({ page }) => {
  await page.goto(ADRESSE);
  const lignes = page.locator('li > .c-match-row');

  await expect(lignes).toHaveCount(3);
  await expect(lignes.nth(0)).toHaveCSS('border-bottom-width', '1px');
  await expect(lignes.nth(1)).toHaveCSS('border-bottom-width', '1px');
  await expect(lignes.nth(2)).toHaveCSS('border-bottom-width', '0px');
});
