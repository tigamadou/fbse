import { expect, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';

const ADRESSE = '/demo/composants/c-palmares';

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-palmares');
});

test('un nom très long passe à la ligne, la pastille et la date restent entières', async ({ page }) => {
  await page.goto(ADRESSE);
  const liste = page.locator('.c-palmares--selection');
  const largeurs = await liste
    .locator('.c-palmares__rang')
    .evaluateAll((p) => p.map((e) => (e as HTMLElement).offsetWidth));
  const dates = await liste.locator('.c-palmares__date').evaluateAll((d) => d.map((e) => e.getClientRects().length));

  expect(new Set(largeurs).size).toBe(1);
  expect(dates.every((lignes) => lignes === 1)).toBe(true);
});

test('le liseré est une bordure de métal, jamais un aplat', async ({ page }) => {
  await page.goto(ADRESSE);
  const or = page.locator('.c-palmares__rang--or').first();

  await expect(or).toHaveCSS('border-top-color', 'rgb(184, 150, 46)');
  await expect(or).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
});
