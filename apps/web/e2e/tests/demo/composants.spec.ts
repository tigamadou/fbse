import { expect, test } from '@playwright/test';
import { verifierPageDemo } from '../../outils/demo';

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierPageDemo(page, info, '/demo/composants', 'composants');
});

test('sous /en, la liste mène à la démonstration en anglais', async ({ page }) => {
  await page.goto('/en/demo/composants');
  await page.getByRole('link', { name: 'c-button' }).click();

  await expect(page).toHaveURL(/\/en\/demo\/composants\/c-button$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});
