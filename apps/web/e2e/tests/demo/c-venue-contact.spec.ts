import { expect, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';
import { zonesTropPetites } from '../../outils/zone-tactile';

const ADRESSE = '/demo/composants/c-venue-contact';
const liens = (page: Page) => page.locator('.c-venue-contact a');

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-venue-contact');
});

test('les liens offrent au moins 44 px', async ({ page }) => {
  await page.goto(ADRESSE);

  await expect(liens(page)).toHaveCount(4);
  expect(await zonesTropPetites(await liens(page).all())).toEqual([]);
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('le téléphone et le courriel sont des liens', async ({ page }) => {
    await page.goto(ADRESSE);

    await expect(liens(page).first()).toHaveAttribute('href', 'tel:+2290100000000');
    await expect(liens(page).nth(1)).toHaveAttribute('href', /^mailto:.+\.example$/);
  });
});
