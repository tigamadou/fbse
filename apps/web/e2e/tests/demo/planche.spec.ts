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
