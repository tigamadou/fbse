import { expect, type Page, test } from '@playwright/test';
import { verifierAccessibilite } from '../../outils/accessibilite';
import { verifierDemo } from '../../outils/demo';
import { attendreHydratation } from '../../outils/hydratation';
import { zonesTropPetites } from '../../outils/zone-tactile';

const ADRESSE = '/demo/composants/c-team-directory';
const LONG = 'Les Gardiens des Nuits de Porto-Novo et de la vallée de l’Ouémé';

const largeur = (page: Page) => page.viewportSize()!.width;
const parametres = (page: Page) => Object.fromEntries(new URL(page.url()).searchParams);
const liste = (page: Page) => page.locator('.c-team-directory__liste');
const tableau = (page: Page) => page.locator('.c-team-directory__tableau');
const debordement = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-team-directory');
});

test('conforme en tableau, sans débordement, noms longs compris', async ({ page }, info) => {
  // Sept chargements, axe et une capture : un seul délai ne suffit pas sur une machine chargée
  test.slow();
  for (const prefixe of ['', '/en']) {
    for (const requete of ['?page=3', '?vue=tableau&page=3', '?vue=tableau&page=2']) {
      await page.goto(`${prefixe}${ADRESSE}${requete}`);
      expect(await debordement(page)).toBe(0);
    }
  }
  await page.goto(`${ADRESSE}?vue=tableau&page=3`);
  await verifierAccessibilite(page);
  await page.screenshot({
    path: `resultats/captures/c-team-directory-tableau-${info.project.name}.png`,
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
    await expect(page.getByRole('link', { name: 'Akpakpa FC', exact: true })).toHaveCount(1);
  }
});

test('sous 768 px, le volet « Trier » range par ancienneté, la team sans date à la fin', async ({ page }) => {
  test.skip(largeur(page) >= 768, 'Le tri est dans la page à partir de 768 px');
  await page.goto(ADRESSE);

  await page.getByRole('button', { name: /^Trier/ }).click();
  await page.getByRole('link', { name: 'Les plus récentes' }).click();

  await expect(page).toHaveURL(/tri=anciennete&sens=desc/);
  await expect(liste(page).locator('.c-card__lien').first()).toHaveText(LONG);
  await page.goto(`${page.url()}&page=3`);
  await expect(liste(page).locator('.c-card__titre')).toHaveText('Dassa Zone [DSZ]');
});

test('les liens d’une team offrent au moins 44 px', async ({ page }) => {
  await page.goto(`${ADRESSE}?vue=tableau`);
  const enTableau = largeur(page) >= 768;
  const liens = page.locator(enTableau ? '.c-team-directory__lien' : '.c-team-directory__liste .c-card__lien');

  await expect(liens).toHaveCount(2);
  expect(await zonesTropPetites(await liens.all())).toEqual([]);
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('recherche, filtre, tri, vue et page se cumulent', async ({ page }) => {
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
    await page.getByRole('link', { name: 'Nom, Z à A' }).click();
    await expect(page).toHaveURL(/sens=desc/);

    if (largeur(page) >= 768) {
      await page.getByRole('link', { name: 'Tableau' }).click();
      await expect(page).toHaveURL(/vue=tableau/);
    }
    await page.getByRole('link', { name: 'Page suivante' }).click();
    await expect(page).toHaveURL(/page=2/);
    const cumul = { q: 'a', jeu: 'combat', tri: 'nom', sens: 'desc' };
    expect(parametres(page)).toMatchObject(cumul);

    // Changer de filtre ramène à la première page
    await ouvrir(/^Filtres$/, 1024);
    await page.getByRole('combobox', { name: 'Ville' }).selectOption('Cotonou');
    await page.getByRole('button', { name: 'Appliquer' }).click();
    await expect(page).toHaveURL(/ville=Cotonou/);
    expect(parametres(page)).toMatchObject(cumul);
    expect(parametres(page)).not.toHaveProperty('page');
  });
});

test('dans le tableau, un tag de cinq lettres et une date restent sur une ligne', async ({ page }) => {
  test.skip(largeur(page) < 768, 'Le tableau est montré à partir de 768 px');
  await page.goto(`${ADRESSE}?vue=tableau&page=3`);

  for (const texte of ['GNPNV', 'mars 2026']) {
    const insecable = tableau(page).getByText(texte, { exact: true });

    expect(await insecable.evaluate((element) => element.getClientRects().length)).toBe(1);
  }
});

test('à partir de 768 px, les cartes d’une rangée ont la même hauteur', async ({ page }) => {
  test.skip(largeur(page) < 768, 'Sous 768 px, une carte par rangée');
  await page.goto(`${ADRESSE}`);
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

for (const { prefixe, langue, appliquer } of [
  { prefixe: '', langue: 'fr', appliquer: 'Appliquer' },
  { prefixe: '/en', langue: 'en', appliquer: 'Apply' },
]) {
  test(`dès 1024 px, « Appliquer » ne pousse rien, avant comme après l’hydratation, en ${langue}`, async ({
    page,
  }, info) => {
    test.skip(largeur(page) < 1024, 'Sous 1024 px, les listes sont dans le volet');
    let lacher = () => {};
    const attente = new Promise<void>((resoudre) => (lacher = resoudre));
    await page.route('**/*', async (route) => {
      if (route.request().resourceType() === 'script') await attente;
      await route.continue();
    });
    await page.goto(`${prefixe}${ADRESSE}`, { waitUntil: 'commit' });
    const bouton = page.getByRole('button', { name: appliquer });
    const listes = page.locator('.c-directory-filters__liste');
    await expect(bouton).toBeVisible();
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    const places = () =>
      page
        .locator('.c-search-box, .c-directory-filters__liste, .c-view-switch, .c-directory-filters__lien')
        .evaluateAll((elements) =>
          elements.map((element) => {
            const { x, y, width, height } = element.getBoundingClientRect();
            return { classe: element.classList[0], x, y, droite: x + width, bas: y + height };
          }),
        );
    const avant = await places();
    await page.screenshot({ path: `resultats/captures/c-team-directory-avant-${langue}-${info.project.name}.png` });

    // Visible sans JavaScript, il ne recouvre rien
    const boite = (await bouton.boundingBox())!;
    expect(
      avant.filter(
        (p) => boite.x < p.droite && boite.x + boite.width > p.x && boite.y < p.bas && boite.y + boite.height > p.y,
      ),
    ).toEqual([]);
    // Maquette 16a : la recherche, les listes et la bascule sur une même rangée
    if (largeur(page) >= 1440) {
      const rangee = avant.filter((p) => p.classe !== 'c-directory-filters__lien');
      expect(rangee.length).toBeGreaterThanOrEqual(5);
      expect(new Set(rangee.map((p) => p.y)).size).toBe(1);
    }

    lacher();
    await attendreHydratation(listes.first());

    await expect(bouton).toHaveCount(0);
    expect(await places()).toEqual(avant);
  });
}
