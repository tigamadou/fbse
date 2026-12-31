import { expect, type Locator, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';
import { zonesTropPetites } from '../../outils/zone-tactile';

const ADRESSE = '/demo/composants/c-bracket-rounds';
const exemple = (page: Page, cas = 'double') => page.locator(`[data-cas="${cas}"] .c-bracket-rounds`);
const debordement = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

/** Au clavier : un contour visible, et rentré pour que le cadre ne le coupe pas. */
async function contourRentre(page: Page, lien: Locator) {
  await lien.focus();
  // Un aller-retour au clavier, pour que « :focus-visible » ne doive rien au focus posé par le test
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  await expect(lien).toBeFocused();
  await expect(lien).not.toHaveCSS('outline-style', 'none');
  expect(await lien.evaluate((a) => parseFloat(getComputedStyle(a).outlineOffset))).toBeLessThan(0);
}

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-bracket-rounds');
});

test('Tab passe les tableaux, les tours, puis les matchs de haut en bas', async ({ page }) => {
  await page.goto(ADRESSE);
  const liens = await exemple(page).getByRole('link').all();
  // Trois tableaux, deux tours voisins, quatre quarts
  expect(liens).toHaveLength(9);

  await liens[0]!.focus();
  let bas = -Infinity;
  for (const [rang, lien] of liens.entries()) {
    if (rang > 0) await page.keyboard.press('Tab');
    await expect(lien).toBeFocused();
    await expect(lien).toBeInViewport();
    if (rang < 5) continue;
    const y = await lien.evaluate((a) => a.getBoundingClientRect().y + window.scrollY);
    expect(y).toBeGreaterThan(bas);
    bas = y;
  }
});

test('Entrée suit l’adresse du tour suivant', async ({ page }) => {
  await page.goto(ADRESSE);
  await exemple(page).getByRole('link', { name: 'Tour suivant' }).focus();
  await page.keyboard.press('Enter');

  await expect(page).toHaveURL(`${ADRESSE}?tableau=gagnants&tour=3`);
  await expect(exemple(page).getByRole('heading', { level: 2 })).toHaveText('Demi-finales');
});

test('flèches et tableaux offrent au moins 44 px au doigt', async ({ page }) => {
  await page.goto(ADRESSE);
  const cibles = await exemple(page).locator('nav a').all();

  expect(await zonesTropPetites(cibles)).toEqual([]);
});

test('aucun débordement, en anglais non plus', async ({ page }) => {
  for (const prefixe of ['', '/en']) {
    await page.goto(`${prefixe}${ADRESSE}?tableau=grande-finale&tour=2`);
    expect(await debordement(page)).toBe(0);
  }
});

test('le contour du focus d’un tableau, courant ou non, reste dans le sélecteur', async ({ page }) => {
  await page.goto(ADRESSE);

  for (const nom of ['Gagnants', 'Perdants']) await contourRentre(page, exemple(page).getByRole('link', { name: nom }));
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('les mêmes liens mènent aux tours et aux matchs', async ({ page }) => {
    await page.goto(ADRESSE);

    await expect(exemple(page).locator('a.c-bracket-match')).toHaveCount(4);
    await expect(exemple(page).locator('a.c-bracket-match').first()).toHaveAttribute('href', `${ADRESSE}?match=9`);
    await exemple(page).getByRole('link', { name: 'Perdants' }).click();
    await expect(page).toHaveURL(`${ADRESSE}?tableau=perdants&tour=1`);
    await expect(exemple(page).getByRole('heading', { level: 2 })).toHaveText('Perdants, tour 1');
  });
});
