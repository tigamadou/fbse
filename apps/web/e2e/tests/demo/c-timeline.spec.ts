import { expect, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-timeline');
});

test('la date est à gauche du texte dès 768 px, au-dessus sinon', async ({ page }) => {
  await page.goto('/demo/composants/c-timeline');
  const etape = page.locator('.c-timeline__etape').first();
  const date = (await etape.locator('.c-timeline__date').boundingBox())!;
  const titre = (await etape.locator('.c-timeline__titre').boundingBox())!;

  if (page.viewportSize()!.width >= 768) {
    expect(date.x + date.width).toBeLessThanOrEqual(titre.x);
  } else {
    expect(date.y + date.height).toBeLessThanOrEqual(titre.y);
    expect(date.x).toBe(titre.x);
  }
});
