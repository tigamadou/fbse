import { expect, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';

const ADRESSE = '/demo/composants/c-photo';
const DECLINAISONS: Record<string, number> = { 375: 480, 768: 768, 1024: 1200, 1440: 1200, 1920: 1200 };

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-photo');
});

test("la déclinaison suit la largeur de l'écran", async ({ page }, info) => {
  await page.goto(ADRESSE);
  const image = page.locator('.c-photo').first();
  await image.scrollIntoViewIfNeeded();

  await expect
    .poll(() => image.evaluate((i: HTMLImageElement) => i.currentSrc))
    .toContain(`-${DECLINAISONS[info.project.name]}.svg`);
});

test('la place est réservée avant le chargement', async ({ page }) => {
  await page.route('**/demo/*.svg', (route) => route.abort());
  await page.goto(ADRESSE);
  const boite = (await page.locator('.c-photo[loading="eager"]').boundingBox())!;

  expect(Math.abs(boite.height - (boite.width * 9) / 16)).toBeLessThanOrEqual(1);
});
