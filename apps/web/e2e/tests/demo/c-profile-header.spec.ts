import { expect, type Locator, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';
import { attendreHydratation } from '../../outils/hydratation';
import { zonesTropPetites } from '../../outils/zone-tactile';

const ADRESSE = '/demo/composants/c-profile-header';
const exemple = (page: Page, cas = 'complet') => page.locator(`[data-cas="${cas}"] .c-profile-header`);
const boite = async (cible: Locator) => (await cible.boundingBox())!;
const partager = (page: Page) => exemple(page).getByRole('link', { name: 'Partager' });

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-profile-header');
});

test('l’avatar chevauche le bandeau, le pseudo reste dessous et garde sa casse', async ({ page }) => {
  await page.goto(ADRESSE);
  for (const cas of ['complet', 'minimal', 'long']) {
    const enTete = exemple(page, cas);
    const bandeau = await boite(enTete.locator('.c-profile-header__bandeau'));
    const bas = bandeau.y + bandeau.height;
    const avatar = await boite(enTete.locator('.c-profile-header__avatar'));

    expect(avatar.y, cas).toBeLessThan(bas);
    expect(avatar.y + avatar.height, cas).toBeGreaterThan(bas);
    expect((await boite(enTete.locator('h1'))).y, cas).toBeGreaterThanOrEqual(bas);
    await expect(enTete.locator('h1')).toHaveCSS('text-transform', 'none');
  }
});

test('« Partager » à droite de l’avatar à 375 px', async ({ page }) => {
  test.skip(page.viewportSize()!.width >= 768, 'mise en page mobile');
  await page.goto(ADRESSE);
  const avatar = await boite(exemple(page).locator('.c-profile-header__avatar'));
  const actions = await boite(partager(page));

  expect(actions.x).toBeGreaterThanOrEqual(avatar.x + avatar.width);
  expect(actions.y).toBeLessThan(avatar.y + avatar.height);
});

test('liens et bouton de 44 px', async ({ page }) => {
  await page.goto(ADRESSE);
  const cibles = [...(await exemple(page).locator('.c-profile-header__teams a').all()), partager(page)];

  expect(cibles).toHaveLength(3);
  expect(await zonesTropPetites(cibles)).toEqual([]);
});

test('« Partager » ouvre le panneau du profil', async ({ page }) => {
  await page.goto(ADRESSE);
  await attendreHydratation(partager(page));
  await partager(page).click();

  await expect(page.getByRole('dialog', { name: 'Partager ce profil' })).toBeVisible();
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('« Partager » est un lien vers le plein écran', async ({ page }) => {
    await page.goto(ADRESSE);

    await expect(partager(page)).toHaveAttribute('href', '/qr/j/demo');
  });
});
