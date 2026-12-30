import { expect, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';

const ADRESSE = '/demo/composants/c-tournament-steps';

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-tournament-steps');
});

test('une colonne sous 768 px, trois au-delà', async ({ page }) => {
  await page.goto(ADRESSE);
  const boites = await page
    .locator('[data-cas="six"] .c-tournament-steps__etape')
    .evaluateAll((etapes) => etapes.map((e) => Math.round(e.getBoundingClientRect().x)));

  expect(new Set(boites).size).toBe(page.viewportSize()!.width < 768 ? 1 : 3);
});
