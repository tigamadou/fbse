import { expect, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';
import { zonesTropPetites } from '../../outils/zone-tactile';

const ADRESSE = '/demo/composants/c-game-filter';

const puces = (page: Page) => page.getByRole('list', { name: 'Filtrer par jeu' });
const puce = (page: Page, nom: string) => puces(page).getByRole('link', { name: nom });
const largeur = (page: Page) => page.viewportSize()!.width;
const debordement = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const haut = async (page: Page, selecteur: string) => (await page.locator(selecteur).first().boundingBox())!;

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-game-filter');
});

test('avec des jeux choisis, rien ne déborde', async ({ page }, info) => {
  await page.goto(`${ADRESSE}?jeu=duel-arena&jeu=chroniques`);

  await expect(puces(page).locator('[aria-current="true"]')).toHaveCount(2);
  expect(await debordement(page)).toBe(0);
  await page.screenshot({ path: `resultats/captures/c-game-filter-choisis-${info.project.name}.png`, fullPage: true });
});

test('les puces offrent au moins 44 px', async ({ page }) => {
  await page.goto(ADRESSE);

  expect(await zonesTropPetites(await puces(page).getByRole('link').all())).toEqual([]);
});

test('au clavier, le dernier jeu est atteint et vient à l’écran', async ({ page }) => {
  await page.goto(ADRESSE);
  const liens = puces(page).getByRole('link');
  await liens.first().focus();

  for (let rang = 1; rang < (await liens.count()); rang += 1) await page.keyboard.press('Tab');

  await expect(liens.last()).toBeFocused();
  // Pas « en entier » : un nom long dépasse à lui seul la largeur d'un téléphone
  await expect(liens.last()).toBeInViewport();
});

test('sous 1024 px, les puces sont entre la recherche et « Filtres »', async ({ page }) => {
  test.skip(largeur(page) >= 1024, 'Ordre du document à partir de 1024 px');
  await page.goto(ADRESSE);
  const recherche = await haut(page, '.c-search-box');
  const rangee = await haut(page, '.c-directory-filters__puces');
  const bouton = await haut(page, '.c-directory-filters__bouton');

  expect(rangee.y).toBeGreaterThanOrEqual(recherche.y + recherche.height);
  expect(bouton.y).toBeGreaterThanOrEqual(rangee.y + rangee.height);
});

test('à partir de 1024 px, les puces sont sous les listes et avant « Trier par »', async ({ page }) => {
  test.skip(largeur(page) < 1024, 'Volet sous 1024 px');
  await page.goto(ADRESSE);
  const listes = await haut(page, '.c-directory-filters__formulaire');
  const rangee = await haut(page, '.c-directory-filters__puces');
  const tri = await haut(page, '.c-directory-filters__tri');

  expect(rangee.y).toBeGreaterThanOrEqual(listes.y);
  expect(rangee.y).toBeGreaterThan((await haut(page, '.c-directory-filters__liste')).y);
  expect(tri.y).toBeGreaterThanOrEqual(rangee.y + rangee.height);
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('choisir deux jeux, chercher, puis en retirer un garde l’autre et la recherche', async ({ page }) => {
    const jeux = () => new URL(page.url()).searchParams.getAll('jeu');
    await page.goto(ADRESSE);

    await puce(page, 'Duel Arena').click();
    await puce(page, 'Foot Virtuel').click();
    await expect(page).toHaveURL(/jeu=duel-arena&jeu=foot-virtuel$/);

    await page.getByRole('search').getByRole('searchbox').fill('open');
    await page.getByRole('search').getByRole('button').click();
    await expect(page).toHaveURL(/q=open/);
    expect(jeux()).toEqual(['duel-arena', 'foot-virtuel']);

    await page.getByRole('link', { name: 'Retirer le filtre Duel Arena' }).click();

    await expect(page).not.toHaveURL(/duel-arena/);
    expect(jeux()).toEqual(['foot-virtuel']);
    expect(new URL(page.url()).searchParams.get('q')).toBe('open');
  });
});
