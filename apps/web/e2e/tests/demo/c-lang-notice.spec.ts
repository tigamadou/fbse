import { expect, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-lang-notice');
});

test('en anglais, le contenu français est annoncé et marqué', async ({ page }) => {
  await page.goto('/en/demo/composants/c-lang-notice');

  await expect(page.getByText('Available in French only')).toBeVisible();
  await expect(page.locator('main [lang="fr"]')).toContainText('Le tournoi aura lieu à Cotonou.');
});
