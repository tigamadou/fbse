import { expect, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';
import { zonesTropPetites } from '../../outils/zone-tactile';

const ADRESSE = '/demo/composants/c-community-list';
const lignes = (page: Page, cas: string) => page.locator(`[data-cas="${cas}"] .c-community-list__ligne`);

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-community-list');
});

test('les liens offrent 44 px', async ({ page }) => {
  await page.goto(ADRESSE);

  expect(await zonesTropPetites(await lignes(page, 'liens').all())).toEqual([]);
});

test('un long nom ne déborde pas', async ({ page }) => {
  await page.goto(`/en${ADRESSE}`);
  await expect(lignes(page, 'sans-liens').first()).toBeVisible();

  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(
    0,
  );
});

test('à zéro membre : la ligne porte le nom seul', async ({ page }) => {
  for (const [prefixe, zero] of [
    ['', /\b0 membre/],
    ['/en', /\b0 member/],
  ] as const) {
    await page.goto(`${prefixe}${ADRESSE}`);
    const derniere = lignes(page, 'sans-liens').last();

    await expect(derniere.locator('.c-community-list__nom')).toBeVisible();
    await expect(derniere.locator('.c-community-list__membres')).toHaveCount(0);
    await expect(page.locator('main')).not.toContainText(zero);
  }
});
