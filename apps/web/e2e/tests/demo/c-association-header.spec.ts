import { expect, type Locator, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';
import { zonesTropPetites } from '../../outils/zone-tactile';

const ADRESSE = '/demo/composants/c-association-header';
const exemple = (page: Page, cas = 'complet') => page.locator(`[data-cas="${cas}"] .c-association-header`);
const boite = async (cible: Locator) => (await cible.boundingBox())!;

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-association-header');
});

test('le nom garde sa casse ; le sigle est à sa suite à partir de 768 px', async ({ page }) => {
  await page.goto(ADRESSE);
  const nom = await boite(exemple(page).locator('h1'));
  const sigle = await boite(exemple(page).locator('.c-association-header__sigle'));

  await expect(exemple(page).locator('h1')).toHaveCSS('text-transform', 'none');
  if (page.viewportSize()!.width < 768) expect(sigle.y).toBeGreaterThanOrEqual(nom.y + nom.height - 1);
  else expect(sigle.x).toBeGreaterThanOrEqual(nom.x + nom.width);
});

test('à 375 px : logo à gauche du nom, le reste dessous', async ({ page }) => {
  test.skip(page.viewportSize()!.width >= 768, 'mise en page mobile');
  await page.goto(ADRESSE);
  const logo = await boite(exemple(page).locator('.c-association-header__logo'));
  const nom = await boite(exemple(page).locator('.c-association-header__nom'));
  const corps = await boite(exemple(page).locator('.c-association-header__corps'));

  expect(nom.x).toBeGreaterThanOrEqual(logo.x + logo.width);
  expect(corps.y).toBeGreaterThanOrEqual(logo.y + logo.height);
  expect(corps.x).toBeLessThanOrEqual(logo.x + 1);
});

test('liens de contact d’au moins 44 px', async ({ page }) => {
  await page.goto(ADRESSE);

  for (const cas of ['complet', 'long']) {
    const liens = await exemple(page, cas).locator('.c-association-header__lien').all();
    expect(liens).toHaveLength(3);
    expect(await zonesTropPetites(liens), cas).toEqual([]);
  }
});

test('le repli d’un sigle de huit lettres larges tient dans son cadre, sur une ligne', async ({ page }) => {
  await page.goto(ADRESSE);
  await page.evaluate(() => document.fonts.ready);

  const mesure = await exemple(page, 'long')
    .locator('.c-association-header__repli')
    .evaluate((cadre) => {
      const plage = document.createRange();
      plage.selectNodeContents(cadre);
      const [f, t] = [cadre, plage].map((e) => e.getBoundingClientRect());
      // Le parent rogne ce qui dépasse : le cadre doit y tenir en entier
      const p = cadre.parentElement!.getBoundingClientRect();
      return {
        sigle: cadre.textContent,
        lignes: new Set(Array.from(plage.getClientRects()).map(({ top }) => Math.round(top))).size,
        gauche: t!.left - f!.left,
        droite: f!.right - t!.right,
        entier: f!.left >= p.left - 0.5 && f!.right <= p.right + 0.5,
      };
    });

  expect(mesure.sigle).toBe('MMMMMMMM');
  expect(mesure.lignes, JSON.stringify(mesure)).toBe(1);
  expect(mesure.gauche, JSON.stringify(mesure)).toBeGreaterThanOrEqual(2);
  expect(mesure.droite, JSON.stringify(mesure)).toBeGreaterThanOrEqual(2);
  expect(mesure.entier, JSON.stringify(mesure)).toBe(true);
});
