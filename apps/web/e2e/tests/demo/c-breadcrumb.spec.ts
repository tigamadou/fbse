import { expect, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-breadcrumb');
});

test('un libellé très long passe à la ligne sans débordement à 375 px', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/demo/composants/c-breadcrumb');

  const long = page.getByRole('navigation', { name: 'Fil d’Ariane' }).nth(1);
  expect((await long.boundingBox())!.height).toBeGreaterThan(44);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(
    0,
  );
});
