import { expect, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';
import { zonesTropPetites } from '../../outils/zone-tactile';

const ADRESSE = '/demo/composants/c-team-list';
const liste = (page: Page, cas: string) => page.locator(`[data-cas="${cas}"] .c-team-list`);
const vignettes = (page: Page, cas: string) => liste(page, cas).locator('.c-team-list__ligne');
const boites = (page: Page, cas: string) =>
  vignettes(page, cas).evaluateAll((toutes) =>
    toutes.map((v) => {
      const { x, y, width, height } = v.getBoundingClientRect();
      return { x: Math.round(x), y: Math.round(y), largeur: width, hauteur: height };
    }),
  );

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-team-list');
});

test('les liens offrent 44 px', async ({ page }) => {
  await page.goto(ADRESSE);

  await expect(vignettes(page, 'liens')).toHaveCount(4);
  expect(await zonesTropPetites(await vignettes(page, 'liens').all())).toEqual([]);
});

test('une colonne sous 768 px, deux ensuite, de hauteurs égales par rangée', async ({ page }) => {
  await page.goto(ADRESSE);
  const [une, deux] = await boites(page, 'long');

  if (page.viewportSize()!.width < 768) {
    expect(deux!.x).toBe(une!.x);
    expect(deux!.y).toBeGreaterThan(une!.y);
  } else {
    expect(deux!.y).toBe(une!.y);
    expect(deux!.x).toBeGreaterThan(une!.x);
    expect(Math.abs(deux!.hauteur - une!.hauteur)).toBeLessThanOrEqual(1);
  }
});

test('une dernière vignette impaire prend toute la largeur', async ({ page }) => {
  test.skip(page.viewportSize()!.width < 768, 'une seule colonne sous 768 px');
  await page.goto(ADRESSE);
  const derniere = (await boites(page, 'sans-liens'))[2]!;
  const largeur = (await liste(page, 'sans-liens').boundingBox())!.width;

  expect(Math.abs(derniere.largeur - largeur)).toBeLessThanOrEqual(1);
});

for (const prefixe of ['', '/en']) {
  test(`de longs noms ne débordent pas (${prefixe || 'fr'})`, async ({ page }) => {
    await page.goto(`${prefixe}${ADRESSE}`);
    await expect(vignettes(page, 'long').first()).toBeVisible();

    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(
      0,
    );
    const debords = await page
      .locator('.c-team-list__ligne')
      .evaluateAll((toutes) => toutes.filter((v) => v.scrollWidth > v.clientWidth).length);
    expect(debords).toBe(0);
  });
}
