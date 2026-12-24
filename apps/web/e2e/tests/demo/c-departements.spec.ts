import { expect, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-departements');
});

test('carte visible dès 1024 px, masquée sinon ; la liste reste entière', async ({ page }) => {
  await page.goto('/demo/composants/c-departements');
  const exemple = page.locator('.c-departements').first();
  const carte = exemple.locator('.c-departements__carte');
  const liste = exemple.locator('.c-departements__liste');

  await expect(liste.locator('li')).toHaveCount(12);
  for (const ligne of await liste.locator('li').all()) await expect(ligne).toBeVisible();
  if (page.viewportSize()!.width >= 1024) {
    await expect(carte).toBeVisible();
    const [gauche, droite] = [(await liste.boundingBox())!, (await carte.boundingBox())!];
    expect(gauche.x + gauche.width).toBeLessThanOrEqual(droite.x);
    expect(droite.height).toBeLessThanOrEqual(640);
  } else {
    await expect(carte).toBeHidden();
  }
});

test('un état long passe à la ligne sans couper le nom du département', async ({ page }) => {
  await page.goto('/demo/composants/c-departements');
  const ligne = page.locator('.c-departements__ligne--en-creation').first();
  await ligne
    .locator('.c-departements__etat')
    .evaluate((etat) => etat.append(' · Correspondant : Koffi-Adjovi Houénoukpo-Agbessi de Souza'));

  const lignesDuNom = await ligne.locator('.c-departements__nom').evaluate((nom) => {
    const contenu = document.createRange();
    contenu.selectNodeContents(nom);
    return contenu.getClientRects().length;
  });

  expect(lignesDuNom).toBe(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(
    0,
  );
});
