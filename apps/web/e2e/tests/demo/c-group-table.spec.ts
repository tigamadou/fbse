import { expect, type Locator, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';
import { zonesTropPetites } from '../../outils/zone-tactile';

const ADRESSE = '/demo/composants/c-group-table';
const exemple = (page: Page, cas = 'championnat') => page.locator(`[data-cas="${cas}"] .c-group-table`);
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
  await verifierDemo(page, info, 'c-group-table');
});

test('à 375 px, le cadre prend le focus et défile aux flèches, sans débordement de la page', async ({ page }, info) => {
  test.skip(info.project.name !== '375', 'Le tableau ne déborde de son cadre qu’en mobile');
  await page.goto(ADRESSE);
  const cadre = exemple(page).getByRole('region', { name: 'Championnat' });
  await cadre.focus();
  await page.keyboard.press('ArrowRight');

  await expect.poll(() => cadre.evaluate((c) => c.scrollLeft)).toBeGreaterThan(0);
  expect(await debordement(page)).toBe(0);
});

test('le nom d’un participant garde sa largeur', async ({ page }) => {
  await page.goto(ADRESSE);
  const nom = exemple(page).locator('tbody th').first();

  expect((await nom.boundingBox())!.width).toBeGreaterThanOrEqual(160);
});

test('chaque lien offre au moins 44 px au doigt', async ({ page }) => {
  await page.goto(ADRESSE);
  const liens = await exemple(page, 'poule').getByRole('link').all();

  // Sept joueurs : le huitième n'est pas affiché
  expect(liens).toHaveLength(7);
  expect(await zonesTropPetites(liens)).toEqual([]);
});

test('le contour du focus d’un participant reste dans le cadre du tableau', async ({ page }) => {
  await page.goto(ADRESSE);

  await contourRentre(page, exemple(page).getByRole('link', { name: 'Kpakpato' }));
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('les participants montrés restent des liens', async ({ page }) => {
    await page.goto(ADRESSE);

    await expect(exemple(page).getByRole('link', { name: 'Kpakpato' })).toHaveAttribute(
      'href',
      `${ADRESSE}?participant=kpakpato`,
    );
    await expect(exemple(page, 'poule').getByRole('rowheader', { name: /Joueur non affiché/ })).toBeVisible();
  });
});
