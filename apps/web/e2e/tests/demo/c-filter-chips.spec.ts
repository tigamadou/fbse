import { expect, test } from '@playwright/test';
import { verifierAccessibilite } from '../../outils/accessibilite';
import { verifierDemo } from '../../outils/demo';

const ADRESSE = '/demo/composants/c-filter-chips';
const FILTRES = '?jeu=tekken-8&jeu=fc27&departement=littoral&vue=liste';

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-filter-chips');
});

for (const { prefixe, langue } of [
  { prefixe: '', langue: 'fr' },
  { prefixe: '/en', langue: 'en' },
]) {
  test(`conforme avec des filtres actifs, en ${langue}`, async ({ page }, info) => {
    await page.goto(`${prefixe}${ADRESSE}${FILTRES}`);

    await expect(page.locator('html')).toHaveAttribute('lang', langue);
    // Sans puces, le contrôle d'accessibilité ne porterait pas sur l'état voulu
    expect(await page.locator('.c-filter-chips__lien').count()).toBeGreaterThan(3);
    await verifierAccessibilite(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(
      0,
    );
    await page.screenshot({
      path: `resultats/captures/c-filter-chips-actifs-${langue}-${info.project.name}.png`,
      fullPage: true,
    });
  });
}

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
