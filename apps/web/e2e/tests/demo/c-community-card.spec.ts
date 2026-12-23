import { expect, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';

const ADRESSE = '/demo/composants/c-community-card';
const cartes = (page: Page, cas: string) => page.locator(`[data-cas="${cas}"] .c-community-card`);

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-community-card');
});

test('sans lien, la carte n’a aucun arrêt clavier', async ({ page }) => {
  await page.goto(ADRESSE);
  const carte = cartes(page, 'liens').nth(1);

  await expect(carte).toBeVisible();
  await expect(carte.locator('a, button, [tabindex]')).toHaveCount(0);
});

test('avec lien, le focus entoure la carte', async ({ page }) => {
  await page.goto(ADRESSE);
  // Le premier arrêt est le retour à la liste, le second la première carte
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  const lien = page.locator('.c-community-card__lien').first();

  await expect(lien).toBeFocused();
  await expect(lien).toHaveCSS('outline-style', 'none');
  expect(await lien.evaluate((element) => getComputedStyle(element, '::after').outlineStyle)).toBe('solid');
});

test('un nom et cinq plateformes ne débordent pas', async ({ page }) => {
  await page.goto(ADRESSE);
  await expect(cartes(page, 'longs').first().locator('li')).toHaveCount(5);

  const debordements = await page
    .locator('.c-community-card')
    .evaluateAll((tout) => tout.filter((carte) => carte.scrollWidth > carte.clientWidth).length);

  expect(debordements).toBe(0);
});
