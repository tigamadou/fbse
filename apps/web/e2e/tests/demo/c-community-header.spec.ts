import { expect, type Locator, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';
import { zonesTropPetites } from '../../outils/zone-tactile';

const ADRESSE = '/demo/composants/c-community-header';
const exemple = (page: Page, cas = 'complet') => page.locator(`[data-cas="${cas}"] .c-community-header`);
const boite = async (cible: Locator) => (await cible.boundingBox())!;
const lieu = (page: Page) => exemple(page).locator('.c-community-header__lien');
const jonctions = (page: Page) => exemple(page).locator('.c-join-links__lien');
const partager = (page: Page) => exemple(page).getByRole('link', { name: 'Partager' });

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-community-header');
});

test('« Rejoindre » suit le nom ; à partir de 1024 px, à droite de l’identité', async ({ page }) => {
  await page.goto(ADRESSE);
  const titre = await boite(exemple(page).locator('h1'));
  const premier = await boite(jonctions(page).first());
  const identite = await boite(exemple(page).locator('.c-community-header__identite'));
  const presentation = await boite(exemple(page).locator('.c-community-header__presentation'));
  const encadre = await boite(exemple(page).locator('.c-community-header__rejoindre'));

  if (page.viewportSize()!.width < 1024) {
    expect(premier.y).toBeGreaterThanOrEqual(titre.y + titre.height);
    expect(premier.y + premier.height).toBeLessThanOrEqual(presentation.y);
  } else {
    expect(encadre.x).toBeGreaterThanOrEqual(identite.x + identite.width);
    expect(encadre.width).toBe(380);
    expect(presentation.x + presentation.width).toBeLessThanOrEqual(encadre.x);
  }
});

test('au clavier : le lieu habituel, puis les liens pour rejoindre, puis Partager', async ({ page }) => {
  await page.goto(ADRESSE);
  await lieu(page).focus();

  for (const suivant of [jonctions(page).nth(0), jonctions(page).nth(1), jonctions(page).nth(2), partager(page)]) {
    await page.keyboard.press('Tab');
    await expect(suivant).toBeFocused();
  }
});

test('sans encadré, une seule colonne', async ({ page }) => {
  await page.goto(ADRESSE);
  const minimal = exemple(page, 'minimal');

  await expect(minimal.locator('.c-community-header__rejoindre')).toHaveCount(0);
  await expect(minimal.locator('.c-community-header__contenu')).toHaveCSS('grid-template-areas', 'none');
});

test('le nom garde sa casse et le lien du lieu fait 44 px', async ({ page }) => {
  await page.goto(ADRESSE);

  await expect(exemple(page).locator('h1')).toHaveCSS('text-transform', 'none');
  expect(await zonesTropPetites([lieu(page)])).toEqual([]);
});
