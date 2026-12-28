import { expect, type Locator, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';
import { attendreHydratation } from '../../outils/hydratation';
import { zonesTropPetites } from '../../outils/zone-tactile';

const ADRESSE = '/demo/composants/c-team-header';
const exemple = (page: Page, cas = 'complet') => page.locator(`[data-cas="${cas}"] .c-team-header`);
const boite = async (cible: Locator) => (await cible.boundingBox())!;
const partager = (page: Page) => exemple(page).getByRole('link', { name: 'Partager' });

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-team-header');
});

test('le nom garde sa casse, le repli est blanc sur fond sombre', async ({ page }) => {
  await page.goto(ADRESSE);

  await expect(exemple(page).locator('h1')).toHaveCSS('text-transform', 'none');
  await expect(exemple(page).locator('.c-team-header__repli')).toHaveCSS('background-color', 'rgb(20, 20, 20)');
  await expect(exemple(page).locator('.c-team-header__repli')).toHaveCSS('color', 'rgb(255, 255, 255)');
});

test('à 375 px : logo à gauche du nom, informations dessous, « Partager » sur toute la largeur', async ({ page }) => {
  test.skip(page.viewportSize()!.width >= 768, 'mise en page mobile');
  await page.goto(ADRESSE);
  const logo = await boite(exemple(page).locator('.c-team-header__logo'));
  const nom = await boite(exemple(page).locator('.c-team-header__nom'));
  const infos = await boite(exemple(page).locator('.c-team-header__infos'));
  const bouton = await boite(partager(page));

  expect(nom.x).toBeGreaterThanOrEqual(logo.x + logo.width);
  expect(infos.y).toBeGreaterThanOrEqual(logo.y + logo.height);
  expect(bouton.y).toBeGreaterThanOrEqual(infos.y + infos.height);
  expect(bouton.width).toBeGreaterThanOrEqual(infos.width - 1);
});

test('bouton de 44 px', async ({ page }) => {
  await page.goto(ADRESSE);

  expect(await zonesTropPetites([partager(page)])).toEqual([]);
});

test('« Partager » ouvre le panneau de la team', async ({ page }) => {
  await page.goto(ADRESSE);
  await attendreHydratation(partager(page));
  await partager(page).click();

  await expect(page.getByRole('dialog', { name: 'Partager la team' })).toBeVisible();
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('« Partager » est un lien vers le plein écran', async ({ page }) => {
    await page.goto(ADRESSE);

    await expect(partager(page)).toHaveAttribute('href', '/qr/e/demo');
  });
});

for (const prefixe of ['', '/en']) {
  test(`le tag à la suite du nom à partir de 768 px (${prefixe || '/fr'})`, async ({ page }) => {
    await page.goto(`${prefixe}${ADRESSE}`);
    const nom = await boite(exemple(page).locator('h1'));
    const tag = await boite(exemple(page).locator('.c-team-header__tag'));

    // 14 px sur mobile ; à partir de 768 px l'échelle « h3 » : 20 px, puis 24 px dès 1024 (17a)
    const largeur = page.viewportSize()!.width;
    const corps = largeur < 768 ? '14px' : largeur < 1024 ? '20px' : '24px';
    await expect(exemple(page).locator('.c-team-header__tag')).toHaveCSS('font-size', corps);
    if (page.viewportSize()!.width < 768) {
      expect(tag.y).toBeGreaterThanOrEqual(nom.y + nom.height - 1);
    } else {
      expect(tag.x).toBeGreaterThanOrEqual(nom.x + nom.width);
      expect(tag.y).toBeGreaterThan(nom.y);
      expect(tag.y + tag.height).toBeLessThanOrEqual(nom.y + nom.height + 1);
    }

    // Un nom long renvoie le tag à la ligne
    const long = exemple(page, 'long');
    const nomLong = await boite(long.locator('h1'));
    expect((await boite(long.locator('.c-team-header__tag'))).y).toBeGreaterThanOrEqual(nomLong.y + nomLong.height - 1);
  });
}

test('le nom du club est un lien d’au moins 44 px, sans déplacer les autres informations', async ({ page }) => {
  await page.goto(ADRESSE);
  const club = exemple(page).locator('.c-team-header__club');

  await expect(club).toHaveText('Club fictif du Lac');
  await expect(club).toHaveCSS('text-decoration-line', 'underline');
  expect(await zonesTropPetites([club])).toEqual([]);
  // La ligne du club garde la hauteur des autres
  const hauteurs = await exemple(page)
    .locator('.c-team-header__infos li')
    .evaluateAll((lignes) => lignes.map((ligne) => Math.round(ligne.getBoundingClientRect().height)));
  expect(new Set(hauteurs).size, String(hauteurs)).toBe(1);
  await expect(exemple(page, 'long').locator('.c-team-header__infos a')).toHaveCount(0);
});
