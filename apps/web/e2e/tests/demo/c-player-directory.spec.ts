import { expect, type Page, test } from '@playwright/test';
import { verifierAccessibilite } from '../../outils/accessibilite';
import { verifierDemo } from '../../outils/demo';
import { zonesTropPetites } from '../../outils/zone-tactile';

const ADRESSE = '/demo/composants/c-player-directory';

const largeur = (page: Page) => page.viewportSize()!.width;
const parametres = (page: Page) => Object.fromEntries(new URL(page.url()).searchParams);
const liste = (page: Page) => page.locator('.c-player-directory__liste');
const tableau = (page: Page) => page.locator('.c-player-directory__tableau');
const debordement = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-player-directory');
});

test('conforme en cartes, sans débordement, pseudos longs compris', async ({ page }, info) => {
  // Sept chargements, axe et une capture : un seul délai ne suffit pas sur une machine chargée
  test.slow();
  for (const prefixe of ['', '/en']) {
    for (const requete of ['?vue=cartes&lettre=K', '?lettre=K', '?vue=cartes&page=4']) {
      await page.goto(`${prefixe}${ADRESSE}${requete}`);
      expect(await debordement(page)).toBe(0);
    }
  }
  await page.goto(`${ADRESSE}?vue=cartes&lettre=K`);
  await verifierAccessibilite(page);
  await page.screenshot({
    path: `resultats/captures/c-player-directory-cartes-${info.project.name}.png`,
    fullPage: true,
  });
});

test('une seule présentation est à l’écran et dans l’arbre d’accessibilité', async ({ page }) => {
  for (const vue of ['tableau', 'cartes']) {
    await page.goto(`${ADRESSE}?vue=${vue}`);
    const enTableau = vue === 'tableau' && largeur(page) >= 768;

    await expect(liste(page)).toBeVisible({ visible: !enTableau });
    if (vue === 'tableau') await expect(tableau(page)).toBeVisible({ visible: enTableau });
    await expect(page.getByRole('table')).toHaveCount(enTableau ? 1 : 0);
    await expect(page.getByRole('link', { name: 'Ayaba', exact: true })).toHaveCount(1);
  }
});

test('sous 768 px, le volet « Trier » inverse l’ordre', async ({ page }) => {
  test.skip(largeur(page) >= 768, 'Le tri est dans la page à partir de 768 px');
  await page.goto(ADRESSE);

  await page.getByRole('button', { name: /^Trier/ }).click();
  await page.getByRole('link', { name: 'Pseudo, Z à A' }).click();

  await expect(page).toHaveURL(/sens=desc/);
  await expect(liste(page).locator('.c-card__titre').first()).toHaveText('Zangbéto le Gardien de Porto-Novo');
});

test('les liens d’un joueur offrent au moins 44 px', async ({ page }) => {
  await page.goto(ADRESSE);
  const enTableau = largeur(page) >= 768;
  const liens = page.locator(enTableau ? '.c-player-directory__lien' : '.c-player-directory__liste .c-card__lien');

  await expect(liens).toHaveCount(2);
  expect(await zonesTropPetites(await liens.all())).toEqual([]);
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('recherche, filtre, tri, vue, lettre et page se cumulent', async ({ page }) => {
    // Une dizaine de navigations à la suite
    test.slow();
    const ouvrir = async (nom: RegExp, sous: number) => {
      if (largeur(page) < sous) await page.getByRole('button', { name: nom }).click();
    };
    await page.goto(ADRESSE);

    await page.getByRole('searchbox').fill('a');
    await page.getByRole('search').getByRole('button').click();
    await expect(page).toHaveURL(/q=a/);

    await ouvrir(/^Filtres$/, 1024);
    await page.getByRole('combobox', { name: 'Jeu' }).selectOption('combat');
    await page.getByRole('button', { name: 'Appliquer' }).click();
    await expect(page).toHaveURL(/jeu=combat/);

    await ouvrir(/^Trier/, 768);
    await page.getByRole('link', { name: 'Pseudo, Z à A' }).click();
    await expect(page).toHaveURL(/sens=desc/);

    if (largeur(page) >= 768) {
      await page.getByRole('link', { name: 'Cartes' }).click();
      await expect(page).toHaveURL(/vue=cartes/);
    }
    await page.getByRole('link', { name: 'K', exact: true }).click();
    await expect(page).toHaveURL(/lettre=K/);
    await page.getByRole('link', { name: 'Retirer la lettre K' }).click();
    await expect(page).not.toHaveURL(/lettre=/);

    await page.getByRole('link', { name: 'Page suivante' }).click();
    await expect(page).toHaveURL(/page=2/);
    const cumul = { q: 'a', jeu: 'combat', tri: 'pseudo', sens: 'desc' };
    expect(parametres(page)).toMatchObject(cumul);

    // Changer de lettre ou de filtre ramène à la première page
    await page.getByRole('link', { name: 'K', exact: true }).click();
    await expect(page).toHaveURL(/lettre=K/);
    expect(parametres(page)).not.toHaveProperty('page');
    await page.goto(`${page.url()}&page=2`);
    await ouvrir(/^Filtres$/, 1024);
    await page.getByRole('combobox', { name: 'Département' }).selectOption('littoral');
    await page.getByRole('button', { name: 'Appliquer' }).click();
    await expect(page).toHaveURL(/departement=littoral/);
    expect(parametres(page)).toMatchObject({ ...cumul, lettre: 'K' });
    expect(parametres(page)).not.toHaveProperty('page');
  });
});

test('à partir de 768 px, les cartes d’une rangée ont la même hauteur', async ({ page }) => {
  test.skip(largeur(page) < 768, 'Sous 768 px, une carte par rangée');
  await page.goto(`${ADRESSE}?vue=cartes&lettre=K`);
  const cartes = liste(page).locator('.c-card');
  await expect(cartes).toHaveCount(2);

  const boites = await cartes.evaluateAll((articles) =>
    articles.map((article) => {
      const { y, height } = article.getBoundingClientRect();
      return { y, height };
    }),
  );

  expect(boites[1]).toEqual(boites[0]);
});

test('à partir de 768 px, la bascule est sur la rangée de la recherche, à droite', async ({ page }) => {
  test.skip(largeur(page) < 768, 'La bascule est masquée sous 768 px');
  await page.goto(ADRESSE);
  const recherche = (await page.getByRole('search').boundingBox())!;
  const bascule = (await page.locator('.c-view-switch').boundingBox())!;

  expect(bascule.y).toBe(recherche.y);
  expect(bascule.x).toBeGreaterThanOrEqual(recherche.x + recherche.width);
});
