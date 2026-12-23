import { expect, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';

const ADRESSE = '/demo/composants/c-error-state?jeu=tekken-8&page=3';

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-error-state');
});

async function reessayer(page: Page) {
  await page.goto(ADRESSE);
  const requete = page.waitForRequest((r) => r.url().endsWith(ADRESSE) && r.resourceType() === 'document');
  await page.getByRole('link', { name: 'Réessayer' }).first().click();

  await requete;
  await expect(page).toHaveURL(ADRESSE);
}

test('« Réessayer » redemande la page et garde les filtres', async ({ page }) => {
  await reessayer(page);
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('« Réessayer » redemande la page et garde les filtres', async ({ page }) => {
    await reessayer(page);
  });
});
