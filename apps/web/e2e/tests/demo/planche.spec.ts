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

test('le podium se lit 1, 2, 3', async ({ page }) => {
  await page.goto(ADRESSE);
  const texte = await page.getByRole('list', { name: 'Podium' }).textContent();

  expect(texte).toMatch(/Kpakpato.*Zangbéto.*Ayaba/);
});

test('chaque carte est un seul lien qui répond 200', async ({ page, request }) => {
  await page.goto(ADRESSE);
  const cartes = await page.locator('[data-planche] article').all();

  expect(cartes).toHaveLength(3);
  for (const carte of cartes) {
    await expect(carte.getByRole('link')).toHaveCount(1);
    const adresse = await carte.getByRole('link').getAttribute('href');
    expect((await request.get(adresse!)).status()).toBe(200);
  }
});
