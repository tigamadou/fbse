import { expect, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';

const ADRESSE = '/demo/composants/c-skeleton';

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-skeleton');
});

for (const { reglage, animation, titre } of [
  { reglage: 'no-preference', animation: 'c-skeleton-pulsation', titre: 'anime les blocs' },
  { reglage: 'reduce', animation: 'none', titre: 'aucune animation si mouvement réduit' },
] as const) {
  test(titre, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: reglage });
    await page.goto(ADRESSE);
    const noms = await page
      .locator('.c-skeleton__bloc')
      .evaluateAll((blocs) => blocs.map((bloc) => getComputedStyle(bloc).animationName));

    expect(noms.length).toBeGreaterThan(4);
    expect(new Set(noms)).toEqual(new Set([animation]));
  });
}
