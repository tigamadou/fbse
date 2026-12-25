import { expect, type Locator, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';
import { attendreHydratation } from '../../outils/hydratation';
import { zonesTropPetites } from '../../outils/zone-tactile';

const ADRESSE = '/demo/composants/c-game-header';
const exemple = (page: Page, cas: string) => page.locator(`[data-cas="${cas}"] .c-game-header`);
const boite = async (cible: Locator) => (await cible.boundingBox())!;
const debordement = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const reglement = (page: Page) => exemple(page, 'complet').locator('a[download]').first();

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-game-header');
});

for (const prefixe of ['', '/en']) {
  test(`nom long sans débordement, boutons de 44 px dans l’écran (${prefixe || '/fr'})`, async ({ page }) => {
    await page.goto(`${prefixe}${ADRESSE}`);
    const boutons = exemple(page, 'long').locator('.c-game-header__actions > a');

    expect(await debordement(page)).toBe(0);
    await expect(boutons).toHaveCount(2);
    expect(await zonesTropPetites(await boutons.all())).toEqual([]);
    for (const bouton of await boutons.all()) {
      const { x, width } = await boite(bouton);
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x + width).toBeLessThanOrEqual(page.viewportSize()!.width);
    }
  });
}

test('seul le logo chevauche la bannière', async ({ page }) => {
  await page.goto(ADRESSE);
  for (const cas of ['complet', 'sans-images', 'retire', 'long']) {
    const enTete = exemple(page, cas);
    const banniere = await boite(enTete.locator('.c-game-header__banniere'));
    const bas = banniere.y + banniere.height;
    const logo = await boite(enTete.locator('.c-game-header__logo'));

    expect(logo.y, cas).toBeLessThan(bas);
    expect(logo.y + logo.height, cas).toBeGreaterThan(bas);
    for (const texte of ['.c-game-header__mentions', '.c-game-header__titre']) {
      expect((await boite(enTete.locator(texte))).y, `${cas} ${texte}`).toBeGreaterThanOrEqual(bas);
    }
  }
});

test('le règlement se télécharge', async ({ page }) => {
  await page.goto(ADRESSE);
  const telechargement = page.waitForEvent('download');
  await reglement(page).click();

  expect((await telechargement).url()).toContain('/demo/photo-1-480.svg');
});

test('« Partager » ouvre le panneau du jeu', async ({ page }) => {
  await page.goto(ADRESSE);
  const partager = exemple(page, 'complet').getByRole('link', { name: 'Partager' });
  await attendreHydratation(partager);
  await partager.click();

  await expect(page.getByRole('dialog', { name: 'Partager le jeu' })).toBeVisible();
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('règlement et partage sont des liens', async ({ page }) => {
    await page.goto(ADRESSE);

    await expect(reglement(page)).toHaveAttribute('href', '/demo/photo-1-480.svg');
    await expect(exemple(page, 'complet').getByRole('link', { name: 'Partager' })).toHaveAttribute(
      'href',
      '/qr/g/demo',
    );
  });
});

test('les boutons ne serrent pas le titre : sur sa droite à partir de 1280 px seulement', async ({ page }) => {
  await page.goto(ADRESSE);
  const enTete = exemple(page, 'long');
  const texte = await boite(enTete.locator('.c-game-header__texte'));
  const actions = await boite(enTete.locator('.c-game-header__actions'));

  if (page.viewportSize()!.width >= 1280) expect(actions.x).toBeGreaterThanOrEqual(texte.x + texte.width);
  else expect(actions.y).toBeGreaterThanOrEqual(texte.y + texte.height);
});
