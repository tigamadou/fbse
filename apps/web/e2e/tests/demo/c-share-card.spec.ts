import { expect, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';
import { zonesTropPetites } from '../../outils/zone-tactile';

const ADRESSE = '/demo/composants/c-share-card';
const exemple = (page: Page) => page.locator('[data-cas="joueur"] .c-share-card');
const pleinEcran = (page: Page) => exemple(page).getByRole('link', { name: 'Afficher en plein écran' });

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-share-card');
});

test('un QR carré de 200 puis 240 px, un lien de 44 px', async ({ page }) => {
  await page.goto(ADRESSE);
  const { width, height } = (await exemple(page).locator('.c-qr').boundingBox())!;

  expect(width).toBe(page.viewportSize()!.width >= 768 ? 240 : 200);
  expect(height).toBe(width);
  expect(await zonesTropPetites([pleinEcran(page)])).toEqual([]);
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('QR, lien en clair et plein écran sont là', async ({ page }) => {
    await page.goto(ADRESSE);

    await expect(exemple(page).getByRole('img', { name: /QR code vers/ })).toBeVisible();
    await expect(exemple(page).locator('.c-share-card__lien')).toContainText('/j/demo');
    await expect(pleinEcran(page)).toHaveAttribute('href', '/qr/j/demo');
  });
});

test('le titre du plein écran garde sa casse', async ({ page }) => {
  await page.goto('/qr/d/otk3');

  await expect(page.locator('.p-qr__titre')).toHaveCSS('text-transform', 'none');
});
