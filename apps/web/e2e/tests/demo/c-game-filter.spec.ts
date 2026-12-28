import { expect, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';
import { attendreHydratation } from '../../outils/hydratation';
import { zonesTropPetites } from '../../outils/zone-tactile';

const ADRESSE = '/demo/composants/c-game-filter';

const puces = (page: Page) => page.getByRole('list', { name: 'Filtrer par jeu' });
const puce = (page: Page, nom: string) => puces(page).getByRole('link', { name: nom });
const largeur = (page: Page) => page.viewportSize()!.width;
const debordement = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const haut = async (page: Page, selecteur: string) => (await page.locator(selecteur).first().boundingBox())!;
// Les puces ont un emplacement par format, un seul à l'écran
const EMPLACEMENT = '.c-directory-filters__puces:visible';

/** Les groupes que Tab traverse dans la barre de filtres, à partir de la recherche. */
async function parcoursAuClavier(page: Page): Promise<string[]> {
  await page.getByRole('search').getByRole('searchbox').focus();
  const groupes: string[] = [];

  for (let rang = 0; rang < 40; rang += 1) {
    const groupe = await page.evaluate(() => {
      const actif = document.activeElement!;
      if (!actif.closest('.c-directory-filters')) return null;
      const reperes = {
        recherche: '.c-search-box',
        puces: '.c-game-filter',
        filtres: '.c-directory-filters__bouton',
        listes: '.c-directory-filters__formulaire',
        tri: '.c-directory-filters__bouton-tri, .c-directory-filters__tri',
      };
      return Object.entries(reperes).find(([, selecteur]) => actif.closest(selecteur))?.[0] ?? 'autre';
    });
    if (groupe === null) break;
    if (groupe !== groupes.at(-1)) groupes.push(groupe);
    await page.keyboard.press('Tab');
  }
  return groupes;
}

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

test('sous 768 px, au clavier, la puce qui a le focus vient en entier ou remplit la rangée', async ({ page }) => {
  test.skip(largeur(page) >= 768, 'Rangée défilante sous 768 px');
  await page.goto(ADRESSE);
  const avantDernier = puce(page, 'Puzzle Club');
  const dernier = puces(page).getByRole('link').last();
  await attendreHydratation(puces(page));
  await puces(page).getByRole('link').first().focus();

  for (let rang = 1; rang < (await puces(page).getByRole('link').count()) - 1; rang += 1) {
    await page.keyboard.press('Tab');
  }
  await expect(avantDernier).toBeFocused();
  await expect(avantDernier).toBeInViewport({ ratio: 1 });

  await page.keyboard.press('Tab');
  await expect(dernier).toBeFocused();
  const { visible, attendue } = await dernier.evaluate((lien) => {
    const rangee = lien.closest('ul')!;
    const puceBords = lien.getBoundingClientRect();
    const rangeeBords = rangee.getBoundingClientRect();
    const gauche = Math.max(puceBords.left, rangeeBords.left, 0);
    const droite = Math.min(puceBords.right, rangeeBords.right, document.documentElement.clientWidth);
    return { visible: droite - gauche, attendue: Math.min(puceBords.width, rangee.clientWidth) };
  });
  // Un pixel de tolérance : les positions sont fractionnaires, le défilement entier
  expect(visible).toBeGreaterThanOrEqual(attendue - 1);
});

test('sous 768 px, la rangée défilante ne rogne pas l’anneau de focus', async ({ page }) => {
  test.skip(largeur(page) >= 768, 'Rangée défilante sous 768 px');
  await page.goto(`${ADRESSE}?jeu=chroniques`);
  await attendreHydratation(puces(page));
  const liens = puces(page).getByRole('link');
  await page.getByRole('search').getByRole('button').focus();

  for (let rang = 0; rang < (await liens.count()); rang += 1) {
    await page.keyboard.press('Tab');
    const lien = liens.nth(rang);
    await expect(lien).toBeFocused();
    const { depasse, anneau, fond } = await lien.evaluate((element) => {
      const style = getComputedStyle(element);
      const sortie = parseFloat(style.outlineOffset) + parseFloat(style.outlineWidth);
      const bords = element.getBoundingClientRect();
      const rangee = element.closest('ul')!.getBoundingClientRect();
      return {
        // Haut, bas et côté du début : une puce plus large que la rangée sort forcément par la fin
        depasse: Math.max(rangee.top - bords.top, bords.bottom - rangee.bottom, rangee.left - bords.left) + sortie,
        anneau: style.outlineColor,
        fond: style.backgroundColor,
      };
    });
    expect(depasse).toBeLessThanOrEqual(0.5);
    expect(anneau).not.toBe(fond);
  }
});

test('au clavier, la barre se parcourt dans l’ordre de l’écran', async ({ page }) => {
  await page.goto(ADRESSE);
  // « Appliquer » parti, le JavaScript est là
  await attendreHydratation(page.locator('.c-directory-filters__liste').first());

  expect(await parcoursAuClavier(page)).toEqual(
    largeur(page) >= 1024 ? ['recherche', 'listes', 'puces', 'tri'] : ['recherche', 'puces', 'filtres', 'tri'],
  );
});

test('une seule liste de puces est à l’écran et dite aux lecteurs d’écran', async ({ page }) => {
  await page.goto(ADRESSE);

  await expect(puces(page)).toHaveCount(1);
  await expect(page.locator('.c-game-filter:visible')).toHaveCount(1);
  await expect(page.locator('.c-game-filter')).toHaveCount(2);
});

test('sous 1024 px, les puces sont entre la recherche et « Filtres »', async ({ page }) => {
  test.skip(largeur(page) >= 1024, 'Ordre du document à partir de 1024 px');
  await page.goto(ADRESSE);
  const recherche = await haut(page, '.c-search-box');
  const rangee = await haut(page, EMPLACEMENT);
  const bouton = await haut(page, '.c-directory-filters__bouton');

  expect(rangee.y).toBeGreaterThanOrEqual(recherche.y + recherche.height);
  expect(bouton.y).toBeGreaterThanOrEqual(rangee.y + rangee.height);
});

test('à partir de 1024 px, les puces sont sous les listes et avant « Trier par »', async ({ page }) => {
  test.skip(largeur(page) < 1024, 'Volet sous 1024 px');
  await page.goto(ADRESSE);
  const listes = await haut(page, '.c-directory-filters__formulaire');
  const rangee = await haut(page, EMPLACEMENT);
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
    // La page chargée, feuille de style comprise : avant elle, les deux emplacements des puces seraient à l'écran
    await page.waitForURL(/jeu=duel-arena$/);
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
