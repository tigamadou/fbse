import { expect, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';

const ADRESSE = '/demo/composants/c-member-card';

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-member-card');
});

test('la photo garde le rapport 4/5', async ({ page }) => {
  await page.goto(ADRESSE);

  for (const media of await page.locator('.c-member-card__media').all()) {
    const boite = (await media.boundingBox())!;
    expect(Math.abs(boite.height - (boite.width * 5) / 4)).toBeLessThanOrEqual(1);
  }
});

test('média de 64 px sous 768, 120 px au-delà', async ({ page }) => {
  await page.goto(ADRESSE);
  const attendu = page.viewportSize()!.width < 768 ? 64 : 120;
  const medias = await page.locator('.c-member-card__media').all();

  expect(medias).toHaveLength(3);
  for (const media of medias) expect((await media.boundingBox())!.width).toBe(attendu);
});
