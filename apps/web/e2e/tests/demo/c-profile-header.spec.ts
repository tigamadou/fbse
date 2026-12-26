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

for (const prefixe of ['', '/en']) {
  test(`département, teams et ancienneté en rangée à partir de 768 px (${prefixe || '/fr'})`, async ({ page }) => {
    await page.goto(`${prefixe}${ADRESSE}`);
    const enTete = exemple(page);
    const centre = async (selecteur: string) => {
      const { y, height } = await boite(enTete.locator(selecteur));
      return y + height / 2;
    };
    const departement = await centre('.c-profile-header__departement');
    const team = await centre('.c-profile-header__teams li >> nth=0');
    const depuis = await centre('.c-profile-header__depuis');
    const largeur = page.viewportSize()!.width;

    if (largeur < 768) {
      expect(team).toBeGreaterThan(departement + 10);
      expect(depuis).toBeGreaterThan(team + 10);
    } else {
      expect(Math.abs(team - departement)).toBeLessThanOrEqual(1);
      // À 768 px, la rangée passe à la ligne avec deux teams
      if (largeur >= 1024) expect(Math.abs(depuis - departement)).toBeLessThanOrEqual(1);
    }
    // Les jeux gardent leur ligne
    expect((await boite(enTete.locator('.c-profile-header__jeux'))).y).toBeGreaterThan(depuis);
  });
}

test('l’avatar en retrait du bord du bandeau à partir de 768 px', async ({ page }) => {
  await page.goto(ADRESSE);
  const bandeau = await boite(exemple(page).locator('.c-profile-header__bandeau'));
  const avatar = await boite(exemple(page).locator('.c-profile-header__avatar'));

  // Sous 768 px, le bandeau va d'un bord à l'autre : l'écart est la seule gouttière
  expect(avatar.x - bandeau.x).toBe(page.viewportSize()!.width >= 768 ? 24 : 20);
});

/** Ordonnée de la ligne de base : le haut d'un témoin en ligne, de taille nulle, posé en fin d'élément. */
const ligneDeBase = (cible: Locator) =>
  cible.evaluate((element) => {
    const temoin = document.createElement('span');
    temoin.style.display = 'inline-block';
    element.append(temoin);
    const { top } = temoin.getBoundingClientRect();
    temoin.remove();
    return top;
  });
const separateurs = (cible: Locator) =>
  cible.evaluate((element) => ['::before', '::after'].map((pseudo) => getComputedStyle(element, pseudo).content));

test('le nom accompagne le pseudo : à sa droite dès 768 px, dessous avec le département sinon', async ({
  page,
}) => {
  await page.goto(ADRESSE);
  const enTete = exemple(page);
  // La page hydratée, le DOM peut être modifié sans écart d'hydratation
  await attendreHydratation(partager(page));
  const pseudo = enTete.locator('h1');
  const nom = enTete.locator('.c-profile-header__nom');
  const departement = enTete.locator('.c-profile-header__departement');
  await expect(nom).toHaveText('Afi Houessou');
  await expect(nom).toHaveCSS('color', 'rgb(74, 74, 74)');
  const titre = await boite(pseudo);
  const place = await boite(nom);

  if (page.viewportSize()!.width >= 768) {
    expect(Math.abs((await ligneDeBase(pseudo)) - (await ligneDeBase(nom)))).toBeLessThanOrEqual(1);
    expect(place.x).toBeGreaterThanOrEqual(titre.x + titre.width);
    expect((await separateurs(nom))[1]).toBe('none');
  } else {
    expect(place.y).toBeGreaterThanOrEqual(titre.y + titre.height - 1);
    expect(Math.abs((await ligneDeBase(nom)) - (await ligneDeBase(departement)))).toBeLessThanOrEqual(1);
    expect((await boite(departement)).x).toBeGreaterThan(place.x);
    expect((await separateurs(nom))[1]).toContain('·');
  }
});

test('sans nom, ni élément ni séparateur', async ({ page }) => {
  await page.goto(ADRESSE);
  const enTete = exemple(page, 'sans-partage');

  await expect(enTete.locator('.c-profile-header__nom')).toHaveCount(0);
  expect(await separateurs(enTete.locator('.c-profile-header__departement'))).toEqual(['none', 'none']);
});
