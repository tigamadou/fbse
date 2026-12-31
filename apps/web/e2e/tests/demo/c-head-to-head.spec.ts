import { expect, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';
import { zonesTropPetites } from '../../outils/zone-tactile';

const ADRESSE = '/demo/composants/c-head-to-head';
const exemple = (page: Page, cas = 'complet') => page.locator(`[data-cas="${cas}"] .c-head-to-head`);

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-head-to-head');
});

test('chaque confrontation offre 44 px au doigt et se parcourt au clavier, contour rentré', async ({ page }) => {
  await page.goto(ADRESSE);
  const liens = exemple(page).getByRole('link');

  await expect(liens).toHaveCount(5);
  expect(await zonesTropPetites(await liens.all())).toEqual([]);
  await liens.first().focus();
  await page.keyboard.press('Tab');
  await expect(liens.nth(1)).toBeFocused();
  await expect(liens.nth(1)).toHaveCSS('outline-style', 'solid');
  await expect(liens.nth(1)).toHaveCSS('outline-offset', '-2px');
});

test('la date passe sous le libellé avant md, devant lui ensuite ; les noms restent lus', async ({ page }, info) => {
  await page.goto(ADRESSE);
  const ligne = exemple(page).locator('.c-head-to-head__ligne').first();
  const date = (await ligne.locator('.c-head-to-head__date').boundingBox())!;
  const libelle = (await ligne.locator('.c-head-to-head__libelle').boundingBox())!;
  const nom = (await exemple(page).locator('.c-head-to-head__nom').first().boundingBox())!;

  if (Number(info.project.name) < 768) {
    expect(date.y).toBeGreaterThanOrEqual(libelle.y + libelle.height - 1);
    expect(nom.width).toBe(1);
  } else {
    expect(date.x + date.width).toBeLessThanOrEqual(libelle.x);
    expect(nom.width).toBeGreaterThan(1);
  }
  await expect(exemple(page).locator('.c-head-to-head__bilan')).toHaveText(/^Kpakpato 4\s+2 Zangbéto$/);
});

test('à 320 px, noms longs compris, la page ne déborde pas', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(`/en${ADRESSE}`);

  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(
    0,
  );
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('les confrontations restent des liens', async ({ page }) => {
    await page.goto(ADRESSE);

    await expect(exemple(page).getByRole('link').first()).toHaveAttribute(
      'href',
      `${ADRESSE}?tournoi=etape-2&match=28`,
    );
  });
});

test('deux noms très longs laissent à la barre au moins un tiers de la largeur', async ({ page }) => {
  await page.goto(ADRESSE);
  const bilan = (await exemple(page, 'nuls').locator('.c-head-to-head__bilan').boundingBox())!;
  const barre = (await exemple(page, 'nuls').locator('.c-head-to-head__barre').boundingBox())!;

  expect(barre.width).toBeGreaterThanOrEqual(bilan.width / 3);
});

test('le camp qui mène se lit par la graisse : nombre et nom', async ({ page }) => {
  await page.goto(ADRESSE);
  const bilan = exemple(page).locator('.c-head-to-head__bilan');

  for (const [cote, graisse] of [
    ['a', '700'],
    ['b', '400'],
  ] as const) {
    const camp = bilan.locator(`.c-head-to-head__camp--${cote}`);
    await expect(camp.locator('.c-head-to-head__victoires')).toHaveCSS('font-weight', graisse);
    await expect(camp.locator('.c-head-to-head__nom')).toHaveCSS('font-weight', graisse);
  }
});
