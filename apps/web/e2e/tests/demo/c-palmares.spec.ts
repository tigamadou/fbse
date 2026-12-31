import { expect, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';

const ADRESSE = '/demo/composants/c-palmares';

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-palmares');
});

test('un nom très long passe à la ligne, la pastille et la date restent entières', async ({ page }) => {
  await page.goto(ADRESSE);
  const liste = page.locator('.c-palmares--selection');
  const largeurs = await liste
    .locator('.c-palmares__rang')
    .evaluateAll((p) => p.map((e) => (e as HTMLElement).offsetWidth));
  const dates = await liste.locator('.c-palmares__date').evaluateAll((d) => d.map((e) => e.getClientRects().length));

  expect(new Set(largeurs).size).toBe(1);
  expect(dates.every((lignes) => lignes === 1)).toBe(true);
});

test('le liseré est une bordure de métal, jamais un aplat', async ({ page }) => {
  await page.goto(ADRESSE);
  const or = page.locator('.c-palmares__rang--or').first();

  await expect(or).toHaveCSS('border-top-color', 'rgb(184, 150, 46)');
  await expect(or).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
});

test('les pastilles des places partagées sont entières et les textes alignés, à 320 px comme ailleurs', async ({
  page,
}, info) => {
  for (const largeur of [320, Number(info.project.name)]) {
    await page.setViewportSize({ width: largeur, height: 800 });
    for (const [prefixe, place] of [
      ['', '9e\u201312e'],
      ['/en', '9th\u201312th'],
    ]) {
      await page.goto(`${prefixe}${ADRESSE}`);
      const liste = page.locator('.c-palmares--partage');
      await expect(liste.locator('.c-palmares__rang--partage').nth(1)).toHaveText(place!);
      const pastilles = await liste
        .locator('.c-palmares__rang--partage')
        .evaluateAll((p) => p.map((e) => e.scrollWidth <= e.clientWidth && e.getClientRects().length === 1));
      expect(pastilles).toEqual([true, true, true]);
      const gauches = await liste
        .locator('.c-palmares__texte')
        .evaluateAll((t) => t.map((e) => Math.round(e.getBoundingClientRect().x)));
      expect(new Set(gauches).size).toBe(1);
      for (const lien of await liste.locator('a.c-palmares__competition').all()) {
        expect((await lien.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(
        0,
      );
    }
  }
});
