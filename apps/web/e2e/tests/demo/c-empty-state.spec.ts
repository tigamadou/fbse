import { expect, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';

const ADRESSE = '/demo/composants/c-empty-state';

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-empty-state');
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('« Effacer les filtres » retire les filtres et garde vue=liste', async ({ page }) => {
    await page.goto(`${ADRESSE}?jeu=clash-royale&departement=zou&vue=liste`);
    await page.getByRole('link', { name: 'Effacer les filtres' }).click();

    await expect(page).toHaveURL(`${ADRESSE}?vue=liste`);
  });
});
