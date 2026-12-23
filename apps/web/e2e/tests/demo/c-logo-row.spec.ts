import { expect, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';

const ADRESSE = '/demo/composants/c-logo-row';
const rangee = (page: Page, cas: string) => page.locator(`[data-cas="${cas}"] .c-logo-row`);

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-logo-row');
});

test('en mobile la rangée défile au clavier', async ({ page }) => {
  test.skip(page.viewportSize()!.width >= 768, 'la rangée ne défile qu’en mobile');
  await page.goto(ADRESSE);
  const liste = rangee(page, 'douze');
  await liste.focus();
  await expect(liste).toBeFocused();
  await page.keyboard.press('ArrowRight');

  await expect.poll(() => liste.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0);
});

test('dès 768 px tout est visible sans défilement', async ({ page }) => {
  test.skip(page.viewportSize()!.width < 768, 'en mobile la rangée défile');
  await page.goto(ADRESSE);
  const liste = rangee(page, 'douze');

  await expect(liste.locator('li')).toHaveCount(12);
  expect(await liste.evaluate((element) => element.scrollWidth - element.clientWidth)).toBe(0);
});

test('la page ne déborde pas', async ({ page }) => {
  await page.goto(ADRESSE);
  await expect(rangee(page, 'douze')).toBeVisible();

  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(
    0,
  );
});
