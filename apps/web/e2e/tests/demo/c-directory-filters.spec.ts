import { expect, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';
import { attendreHydratation } from '../../outils/hydratation';
import { zonesTropPetites } from '../../outils/zone-tactile';

const ADRESSE = '/demo/composants/c-directory-filters';

const jeu = (page: Page) => page.getByRole('combobox', { name: 'Jeu' });
const bouton = (page: Page) => page.getByRole('button', { name: 'Filtres', exact: true });
const boutonTri = (page: Page) => page.getByRole('button', { name: /^Trier/ });
const listes = (page: Page) => page.locator('.c-directory-filters__liste');
const enVolet = (page: Page) => page.viewportSize()!.width < 1024;
const parametres = (page: Page) => Object.fromEntries(new URL(page.url()).searchParams);

/** Sous 1024 px, les listes sont dans le volet ; au-delà, déjà à l'écran. */
async function montrerLesListes(page: Page): Promise<void> {
  if (enVolet(page)) await bouton(page).click();
  await expect(jeu(page)).toBeVisible();
}

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-directory-filters');
});

test('sous 1024 px, le volet s’ouvre et se ferme, et rend le focus au bouton', async ({ page }, info) => {
  test.skip(!enVolet(page), 'Les listes sont dans la page à partir de 1024 px');
  await page.goto(ADRESSE);
  await expect(jeu(page)).toBeHidden();

  await bouton(page).click();
  await expect(jeu(page)).toBeVisible();
  await page.screenshot({ path: `resultats/captures/c-directory-filters-volet-${info.project.name}.png` });
  await page.keyboard.press('Escape');
  await expect(jeu(page)).toBeHidden();
  await expect(bouton(page)).toBeFocused();

  await bouton(page).click();
  await page.getByRole('button', { name: 'Fermer' }).click();
  await expect(jeu(page)).toBeHidden();
  await expect(bouton(page)).toBeFocused();
});

test('à partir de 1024 px, les listes sont visibles sans bouton', async ({ page }) => {
  test.skip(enVolet(page), 'Volet sous 1024 px');
  await page.goto(ADRESSE);

  await expect(listes(page)).toHaveCount(4);
  for (const liste of await listes(page).all()) await expect(liste).toBeVisible();
  await expect(bouton(page)).toBeHidden();
  await expect(page.getByRole('button', { name: 'Fermer' })).toBeHidden();
});

test('un choix s’applique aussitôt, sans page, le focus sur la liste et le volet ouvert', async ({ page }) => {
  await page.goto(`${ADRESSE}?vue=cartes&page=2`);
  // Par la classe : le volet fermé cache les listes aux rôles
  await attendreHydratation(listes(page).first());
  await montrerLesListes(page);
  await expect(page.getByRole('button', { name: 'Appliquer' })).toHaveCount(0);

  await jeu(page).focus();
  await jeu(page).selectOption('combat');

  await expect(page).toHaveURL(/jeu=combat/);
  expect(parametres(page)).toEqual({ vue: 'cartes', jeu: 'combat' });
  await expect(jeu(page)).toHaveValue('combat');
  await expect(jeu(page)).toBeFocused();
  await expect(jeu(page)).toBeVisible();
});

test('un volet resté ouvert reste utilisable quand l’écran s’élargit', async ({ page }) => {
  test.skip(page.viewportSize()!.width !== 768, 'Passage de 768 à 1024 px');
  await page.goto(ADRESSE);
  // Par la classe : le volet fermé cache les listes aux rôles
  await attendreHydratation(listes(page).first());
  await bouton(page).click();

  await page.setViewportSize({ width: 1024, height: 800 });

  for (const liste of await listes(page).all()) await expect(liste).toBeInViewport({ ratio: 1 });
  await jeu(page).selectOption('football');
  await expect(page).toHaveURL(/jeu=football/);
});

test('listes, boutons et liens offrent au moins 44 px', async ({ page }) => {
  await page.goto(ADRESSE);
  const recherche = page.getByRole('search').getByRole('button');
  const liens = page.locator('.c-directory-filters__lien');

  if (page.viewportSize()!.width >= 768) expect(await zonesTropPetites(await liens.all())).toEqual([]);
  else {
    expect(await zonesTropPetites([recherche, bouton(page), boutonTri(page)])).toEqual([]);
    await boutonTri(page).click();
    expect(await zonesTropPetites(await liens.all())).toEqual([]);
    await page.keyboard.press('Escape');
  }
  await montrerLesListes(page);
  expect(await zonesTropPetites(await listes(page).all())).toEqual([]);
  if (enVolet(page)) expect(await zonesTropPetites([page.getByRole('button', { name: 'Fermer' })])).toEqual([]);
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('« Appliquer » garde la vue et retire la page', async ({ page }) => {
    await page.goto(`${ADRESSE}?vue=cartes&page=2`);
    await montrerLesListes(page);

    await jeu(page).selectOption('combat');
    await page.getByRole('button', { name: 'Appliquer' }).click();

    await expect(page).toHaveURL(/jeu=combat/);
    expect(parametres(page)).toMatchObject({ vue: 'cartes', jeu: 'combat' });
    expect(parametres(page)).not.toHaveProperty('page');
  });

  test('la recherche garde les filtres', async ({ page }) => {
    await page.goto(`${ADRESSE}?jeu=combat&vue=cartes&page=2`);
    const recherche = page.getByRole('search');

    await recherche.getByRole('searchbox').fill('seNA');
    await recherche.getByRole('button', { name: 'Rechercher' }).click();

    await expect(page).toHaveURL(/q=seNA/);
    expect(parametres(page)).toEqual({ jeu: 'combat', vue: 'cartes', q: 'seNA' });
  });

  test('un lien trie, en gardant le reste', async ({ page }) => {
    await page.goto(`${ADRESSE}?jeu=combat&page=2`);
    if (page.viewportSize()!.width < 768) await boutonTri(page).click();

    await page.getByRole('link', { name: 'Pseudo, Z à A' }).click();

    await expect(page).toHaveURL(/sens=desc/);
    expect(parametres(page)).toEqual({ jeu: 'combat', tri: 'pseudo', sens: 'desc' });
  });
});

test('un volet de filtres resté ouvert ne recouvre pas la suite quand l’écran s’élargit', async ({ page }) => {
  test.skip(page.viewportSize()!.width !== 768, 'Passage de 768 à 1024 px');
  await page.goto(ADRESSE);
  await attendreHydratation(listes(page).first());
  await bouton(page).click();

  await page.setViewportSize({ width: 1024, height: 800 });

  await expect(page.locator('.c-directory-filters__volet:popover-open')).toHaveCount(0);
  // Resté dans la couche supérieure, le volet poserait les listes en haut à gauche de la page
  const recherche = (await page.getByRole('search').boundingBox())!;
  const liste = (await listes(page).first().boundingBox())!;
  expect(liste.y).toBeGreaterThanOrEqual(recherche.y);
});

test('un volet de tri resté ouvert se ferme quand l’écran s’élargit', async ({ page }) => {
  test.skip(page.viewportSize()!.width !== 375, 'Passage de 375 à 768 px');
  await page.goto(ADRESSE);
  await attendreHydratation(listes(page).first());
  await boutonTri(page).click();

  await page.setViewportSize({ width: 768, height: 800 });

  await expect(page.locator('.c-directory-filters__tri:popover-open')).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Pseudo, Z à A' })).toBeVisible();
});

test.describe('tant que le JavaScript n’est pas là', () => {
  const appliquer = (page: Page) => page.getByRole('button', { name: 'Appliquer' });

  test('s’il ne charge pas, « Appliquer » envoie les filtres', async ({ page }) => {
    await page.route('**/*', (route) =>
      route.request().resourceType() === 'script' ? route.abort() : route.continue(),
    );
    await page.goto(ADRESSE);
    await montrerLesListes(page);

    await jeu(page).selectOption('combat');
    await appliquer(page).click();

    await expect(page).toHaveURL(/jeu=combat/);
  });

  test('quand il arrive, « Appliquer » s’efface sans rien déplacer', async ({ page }) => {
    let lacher = () => {};
    const attente = new Promise<void>((resoudre) => (lacher = resoudre));
    await page.route('**/*', async (route) => {
      if (route.request().resourceType() === 'script') await attente;
      await route.continue();
    });
    await page.goto(ADRESSE, { waitUntil: 'commit' });
    await montrerLesListes(page);
    await expect(appliquer(page)).toBeVisible();
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    const places = () =>
      page
        .locator('.c-directory-filters__liste, .c-directory-filters__lien, .c-directory-filters__fermer')
        .evaluateAll((elements) => elements.map((e) => JSON.stringify(e.getBoundingClientRect())));
    const avant = await places();

    lacher();
    await attendreHydratation(listes(page).first());

    await expect(appliquer(page)).toHaveCount(0);
    expect(await places()).toEqual(avant);
  });
});

for (const javaScriptEnabled of [true, false]) {
  test.describe(javaScriptEnabled ? 'plusieurs valeurs' : 'plusieurs valeurs, sans JavaScript', () => {
    test.use({ javaScriptEnabled });

    test('chercher puis choisir une liste garde les deux valeurs d’un paramètre', async ({ page }) => {
      const gardees = () => new URL(page.url()).searchParams.getAll('plateforme');
      await page.goto(`${ADRESSE}?plateforme=a&plateforme=b`);
      if (javaScriptEnabled) await attendreHydratation(listes(page).first());
      const recherche = page.getByRole('search');

      await recherche.getByRole('searchbox').fill('sena');
      await recherche.getByRole('searchbox').press('Enter');
      await expect(page).toHaveURL(/q=sena/);
      expect(gardees()).toEqual(['a', 'b']);

      await montrerLesListes(page);
      await jeu(page).selectOption('combat');
      if (!javaScriptEnabled) await page.getByRole('button', { name: 'Appliquer' }).click();

      await expect(page).toHaveURL(/jeu=combat/);
      expect(gardees()).toEqual(['a', 'b']);
      expect(new URL(page.url()).searchParams.get('q')).toBe('sena');
    });
  });
}
