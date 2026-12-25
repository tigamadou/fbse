import { expect, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';

const ADRESSE = '/demo/composants/c-gamertags';
const exemple = (page: Page, cas: string) => page.locator(`[data-cas="${cas}"] .c-gamertags`);

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-gamertags');
});

test('de longs identifiants ne débordent pas', async ({ page }) => {
  await page.goto(ADRESSE);

  await expect(exemple(page, 'long')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(
    0,
  );
  expect(await exemple(page, 'long').evaluate((e) => e.scrollWidth - e.clientWidth)).toBe(0);
});
