import { expect, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';

const ADRESSE = '/demo/composants/c-filter-chips';
const FILTRES = '?jeu=tekken-8&jeu=fc27&departement=littoral&vue=liste';

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-filter-chips');
});

test('conforme avec des filtres actifs', async ({ page }, info) => {
  await page.goto(`${ADRESSE}${FILTRES}`);

  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(
    0,
  );
  await page.screenshot({
    path: `resultats/captures/c-filter-chips-actifs-${info.project.name}.png`,
    fullPage: true,
  });
});

test('chaque puce offre au moins 44 px de haut et 44 px de large', async ({ page }) => {
  await page.goto(`${ADRESSE}${FILTRES}`);
  const liens = await page.locator('.c-filter-chips__lien').all();

  expect(liens.length).toBeGreaterThan(3);
  for (const lien of liens) {
    const boite = await lien.boundingBox();
    expect(boite?.height).toBeGreaterThanOrEqual(44);
    expect(boite?.width).toBeGreaterThanOrEqual(44);
  }
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('retirer un filtre garde les autres et vue=liste', async ({ page }) => {
    await page.goto(`${ADRESSE}${FILTRES}`);
    await page.getByRole('link', { name: 'Retirer le filtre Tekken 8', exact: true }).click();

    await expect(page).toHaveURL(`${ADRESSE}?jeu=fc27&departement=littoral&vue=liste`);
    await expect(page.getByRole('link', { name: 'Retirer le filtre Tekken 8', exact: true })).toHaveCount(0);
  });
});
