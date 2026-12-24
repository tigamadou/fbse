import { expect, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';

const ADRESSE = '/demo/composants/c-method-block';

const etapes = (page: Page, cas: string) =>
  page
    .locator(`[data-cas="${cas}"] .c-method-block__etape`)
    .evaluateAll((e) => e.map((etape) => etape.getBoundingClientRect()).map(({ x, y }) => ({ x, y })));

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-method-block');
});

test('en ligne à partir de 1280 px, en colonne en dessous', async ({ page }) => {
  await page.goto(ADRESSE);
  const [premiere, deuxieme, troisieme] = await etapes(page, 'trois');

  if (page.viewportSize()!.width >= 1280) {
    expect([deuxieme!.y, troisieme!.y]).toEqual([premiere!.y, premiere!.y]);
    expect(troisieme!.x).toBeGreaterThan(deuxieme!.x);
  } else {
    expect([deuxieme!.x, troisieme!.x]).toEqual([premiere!.x, premiere!.x]);
    expect(troisieme!.y).toBeGreaterThan(deuxieme!.y);
  }
});

test('cinq étapes longues à 1280 px sans débordement', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(ADRESSE);
  const bloc = page.locator('[data-cas="cinq"] .c-method-block');

  expect(new Set((await etapes(page, 'cinq')).map(({ y }) => y)).size).toBe(1);
  expect(await bloc.evaluate((e) => e.scrollWidth - e.clientWidth)).toBe(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(
    0,
  );
});
