// Présentation de la fédération, avec les données de « make e2e-fixtures ». Aucun total ni titre de date n'est figé.
import { expect, type Locator, type Page, test } from '@playwright/test';
import { verifierAccessibilite } from '../outils/accessibilite';
import { zonesTropPetites } from '../outils/zone-tactile';

const frise = (page: Page) => page.locator('.c-timeline__etape');
const departements = (page: Page) => page.locator('.c-departements__liste li');
const carte = (page: Page) => page.locator('.c-departements__carte');
const chiffres = (page: Page) => page.locator('.p-federation__chiffre');
const ancre = (page: Page) => page.getByRole('link', { name: 'Affiliation et tutelle' });
const boite = async (cible: Locator) => (await cible.boundingBox())!;

for (const { adresse, langue } of [
  { adresse: '/federation', langue: 'fr' },
  { adresse: '/en/federation', langue: 'en' },
]) {
  test(`${adresse} : 200, accessible, sans débordement`, async ({ page }, info) => {
    const reponse = await page.goto(adresse);

    expect(reponse?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', langue);
    await expect(frise(page).first()).toBeVisible();
    await verifierAccessibilite(page);
    const debordement = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(debordement).toBe(0);
    await page.screenshot({
      path: `resultats/captures/federation-${langue}-${info.project.name}.png`,
      fullPage: true,
    });
  });
}

test('mise en page', async ({ page }) => {
  await page.goto('/federation');
  const largeur = page.viewportSize()!.width;

  expect(await frise(page).count()).toBeGreaterThan(0);
  await expect(departements(page)).toHaveCount(12);
  for (const conteneur of await page.locator('main .l-container').all()) {
    expect((await boite(conteneur)).width).toBeLessThanOrEqual(1440);
  }
  await expect(chiffres(page)).toHaveCount(5);
  const lignes = await chiffres(page).evaluateAll((tous) => tous.map((c) => Math.round(c.getBoundingClientRect().y)));
  expect(new Set(lignes).size).toBe(largeur >= 1024 ? 1 : 3);
  if (largeur >= 1024) {
    await expect(carte(page)).toBeVisible();
    const liste = await boite(page.locator('.c-departements__liste'));
    expect(liste.x + liste.width).toBeLessThanOrEqual((await boite(carte(page))).x);
  } else {
    await expect(carte(page)).toBeHidden();
  }
});

test('les joueurs et les teams des chiffres sont ceux de la base', async ({ page, request }) => {
  const donnees: { chiffres: { cle: string; valeur: number }[] } = await (
    await request.get('/api/v1/federation')
  ).json();
  const valeurs = Object.fromEntries(donnees.chiffres.map(({ cle, valeur }) => [cle, valeur]));
  // Ceux de la démonstration : les joueurs affichables et toutes les teams
  expect([valeurs.joueurs, valeurs.teams]).toEqual([115, 19]);

  await page.goto('/federation');

  // Les deux premiers chiffres
  await expect(chiffres(page).nth(0).locator('.p-federation__valeur')).toHaveText('115');
  await expect(chiffres(page).nth(1).locator('.p-federation__valeur')).toHaveText('19');
});

test('le chiffre des tournois est celui des tournois en cours et terminés', async ({ page, request }) => {
  const total = async (statut: string) =>
    ((await (await request.get(`/api/v1/tournois?statut=${statut}`)).json()) as { total: number }).total;
  const organises = (await total('en-cours')) + (await total('termine'));
  // Jamais la valeur saisie à la main avant ce calcul
  expect(organises).toBeGreaterThan(0);
  expect(organises).not.toBe(142);
  const donnees: { chiffres: { cle: string; valeur: number }[] } = await (
    await request.get('/api/v1/federation')
  ).json();
  expect(donnees.chiffres.find(({ cle }) => cle === 'tournois')!.valeur).toBe(organises);

  for (const [adresse, libelle] of [
    ['/federation', 'tournois organisés'],
    ['/en/federation', 'tournaments held'],
  ] as const) {
    await page.goto(adresse);

    const chiffre = chiffres(page).filter({ hasText: libelle });
    await expect(chiffre.locator('.p-federation__valeur')).toHaveText(String(organises));
  }
});

test('le chiffre des lieux est celui des lieux publiés', async ({ page, request }) => {
  const donnees: { chiffres: { cle: string; valeur: number }[] } = await (
    await request.get('/api/v1/federation')
  ).json();
  const lieux = donnees.chiffres.find(({ cle }) => cle === 'lieux')!.valeur;
  // Ceux de la démonstration : les 13 lieux publiés, jamais une valeur saisie
  expect(lieux).toBe(13);

  for (const [adresse, libelle] of [
    ['/federation', 'lieux référencés'],
    ['/en/federation', 'listed venues'],
  ] as const) {
    await page.goto(adresse);

    const chiffre = chiffres(page).filter({ hasText: libelle });
    await expect(chiffre.locator('.p-federation__valeur')).toHaveText(String(lieux));
  }
});

test('la phrase compte les ligues actives', async ({ page }) => {
  await page.goto('/federation');
  const phrase = await page.locator('.p-federation__phrase--implantation').innerText();
  const actives = await departements(page).filter({ hasText: 'Ligue active' }).count();

  expect(actives).toBeGreaterThan(0);
  expect(Number(/dont (\d+) dotés?/.exec(phrase)![1])).toBe(actives);
  await expect(page.locator('.c-departements__carte path.is-active')).toHaveCount(actives);
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('la mission, la frise, la liste et l’ancre sont là', async ({ page }) => {
    await page.goto('/federation');

    await expect(page.locator('.p-federation__phrase').first()).toBeVisible();
    await expect(frise(page).first()).toBeVisible();
    await expect(departements(page)).toHaveCount(12);
    await expect(ancre(page)).toBeVisible();
  });
});

test('l’ancre mène à l’affiliation', async ({ page }) => {
  await page.goto('/federation');

  expect(await zonesTropPetites([ancre(page)])).toEqual([]);
  await ancre(page).click();

  await expect(page).toHaveURL('/federation#affiliation');
  await expect(page.locator('#affiliation')).toBeInViewport();
});

test('dans les encadrés, les noms sont détachés de l’intertitre', async ({ page }) => {
  await page.goto('/federation');

  for (const encadre of await page.locator('.p-federation__encadre').all()) {
    const titre = await boite(encadre.locator('h2'));
    const noms = await boite(encadre.locator('.p-federation__noms'));
    expect(noms.y - (titre.y + titre.height)).toBeGreaterThanOrEqual(12);
  }
});

test('« Sans ligue » ne prend le gris clair que dès 1024 px, à 13 px au moins', async ({ page }) => {
  await page.goto('/federation');
  const ligne = page.locator('.c-departements__ligne').first();
  // Les données de démonstration dotent les douze départements : l'état est posé sur une ligne
  await ligne.evaluate((e) => e.setAttribute('class', 'c-departements__ligne c-departements__ligne--sans'));
  const etat = ligne.locator('.c-departements__etat');

  if (page.viewportSize()!.width < 1024) {
    await expect(etat).toHaveCSS('color', 'rgb(74, 74, 74)');
  } else {
    await expect(etat).toHaveCSS('color', 'rgb(106, 106, 106)');
    await expect(etat).toHaveCSS('font-size', '13px');
  }
});

test('dès 1024 px, la carte part à hauteur de l’intertitre d’implantation', async ({ page }) => {
  await page.goto('/federation');
  const section = page.locator('.p-federation__section').filter({ has: page.locator('.c-departements') });
  const titre = await boite(section.locator('h2'));
  const phrase = await boite(section.locator('.p-federation__phrase'));
  const liste = await boite(section.locator('.c-departements__liste'));

  // Ordre de lecture et empilement inchangés : intertitre, phrase, liste
  expect(phrase.y).toBeGreaterThanOrEqual(titre.y + titre.height);
  expect(liste.y).toBeGreaterThanOrEqual(phrase.y + phrase.height);
  if (page.viewportSize()!.width >= 1024) {
    const dessin = await boite(carte(page));
    expect(Math.abs(dessin.y - titre.y)).toBeLessThanOrEqual(1);
    expect(phrase.x + phrase.width).toBeLessThanOrEqual(dessin.x);
  }
});
