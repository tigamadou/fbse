// Page des équipes nationales, avec les données de « make e2e-fixtures ». Aucun titre ni total de sélections n'est figé.
import { expect, type Locator, type Page, test } from '@playwright/test';
import { verifierAccessibilite } from '../outils/accessibilite';
import { attendreHydratation } from '../outils/hydratation';
import { zonesTropPetites } from '../outils/zone-tactile';

const cartes = (page: Page) => page.locator('.c-selection-card');
const titres = (page: Page) => page.locator('.c-selection-card__titre').allTextContents();
const jeux = (page: Page) => page.getByRole('navigation', { name: 'Filtrer par jeu' });
const categories = (page: Page) => page.getByRole('navigation', { name: 'Filtrer par catégorie' });
const lignes = async (page: Page) => [
  await page.locator('.c-palmares__ligne').count(),
  await page.locator('.c-echeances__ligne').count(),
];
const boite = async (cible: Locator) => (await cible.boundingBox())!;
const debordement = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

/** Le jeu de la première carte, et le paramètre que son filtre porte. */
async function premierJeu(page: Page): Promise<{ nom: string; code: string }> {
  const nom = (await titres(page))[0]!.split(' — ')[0]!;
  const href = await jeux(page).getByRole('link', { name: nom, exact: true }).getAttribute('href');
  return { nom, code: new URL(href!, 'http://site').searchParams.get('jeu')! };
}

for (const { adresse, langue } of [
  { adresse: '/selections', langue: 'fr' },
  { adresse: '/en/selections', langue: 'en' },
]) {
  test(`${adresse} : 200, accessible, sans débordement`, async ({ page }, info) => {
    const reponse = await page.goto(adresse);

    expect(reponse?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', langue);
    expect(await cartes(page).count()).toBeGreaterThan(0);
    await verifierAccessibilite(page);
    expect(await debordement(page)).toBe(0);
    await page.screenshot({
      path: `resultats/captures/selections-${langue}-${info.project.name}.png`,
      fullPage: true,
    });
  });
}

test('mise en page', async ({ page }) => {
  await page.goto('/selections');
  const largeur = page.viewportSize()!.width;
  const positions = await cartes(page).evaluateAll((toutes) => toutes.map((c) => c.getBoundingClientRect().x));

  expect(new Set(positions.map(Math.round)).size).toBe(largeur < 768 ? 1 : largeur < 1024 ? 2 : 3);
  const palmares = page.getByRole('heading', { name: 'Palmarès international' });
  const competitions = page.getByRole('heading', { name: 'Prochaines compétitions' });
  await expect(palmares).toBeVisible();
  await expect(competitions).toBeVisible();
  const [gauche, droite] = [await boite(palmares), await boite(competitions)];
  if (largeur < 1024) expect(droite.y).toBeGreaterThan(gauche.y);
  else {
    expect(droite.y).toBeCloseTo(gauche.y, 0);
    expect(droite.x).toBeGreaterThan(gauche.x);
  }
  for (const conteneur of await page.locator('main .l-container').all()) {
    expect((await boite(conteneur)).width).toBeLessThanOrEqual(1440);
  }
  await expect(page.locator('main').getByText('FBSE', { exact: true })).toHaveCount(1);
});

test('les catégories : une rangée de pastilles en mobile, un sélecteur à droite ensuite', async ({ page }) => {
  await page.goto('/selections');
  const boites: { x: number; y: number; width: number; height: number }[] = [];
  for (const pastille of await categories(page).locator('.c-category-filter__pastille').all()) {
    boites.push(await boite(pastille));
  }
  const ecarts = boites.slice(1).map((b, rang) => Math.round(b.x - boites[rang]!.x - boites[rang]!.width));
  const jeu = await boite(jeux(page));
  const categorie = await boite(categories(page));

  if (page.viewportSize()!.width < 768) {
    expect(ecarts.every((ecart) => ecart > 0)).toBe(true);
    expect(categorie.y).toBeGreaterThanOrEqual(jeu.y + jeu.height);
  } else {
    expect(ecarts).toEqual([0, 0, 0]);
    const barre = await boite(page.locator('.p-selections__filtres'));
    // Collé à la marge droite du conteneur
    expect(Math.round(barre.x + barre.width - categorie.x - categorie.width)).toBe(40);
  }
});

test('les deux filtres se combinent', async ({ page }) => {
  await page.goto('/selections');
  const avant = await lignes(page);
  const { nom, code } = await premierJeu(page);
  await attendreHydratation(jeux(page).getByRole('link', { name: nom, exact: true }));

  await jeux(page).getByRole('link', { name: nom, exact: true }).click();
  await expect(page).toHaveURL(`/selections?jeu=${code}`);
  await categories(page).getByRole('link', { name: 'Open' }).click();

  await expect(page).toHaveURL(`/selections?jeu=${code}&categorie=open`);
  await expect(jeux(page).locator('[aria-current]')).toHaveText(nom);
  await expect(categories(page).locator('[aria-current]')).toHaveText('Open');
  await expect(cartes(page).first()).toBeVisible();
  expect([...new Set(await titres(page))]).toEqual([`${nom} — Open`]);
  expect(await lignes(page)).toEqual(avant);
});

test('combinaison sans sélection', async ({ page }) => {
  await page.goto('/selections');
  const { code } = await premierJeu(page);
  let vides = 0;

  for (const categorie of ['open', 'feminin', 'jeunes']) {
    await page.goto(`/selections?jeu=${code}&categorie=${categorie}`);
    if ((await page.locator('.c-empty-state').count()) === 0) continue;
    vides += 1;
    await expect(cartes(page)).toHaveCount(0);
    await expect(page.locator('.c-empty-state')).toContainText('Aucune sélection constituée pour cette combinaison.');
  }

  expect(vides).toBeGreaterThan(0);
});

test('paramètres invalides : ignorés', async ({ page }) => {
  await page.goto('/selections');
  const toutes = await cartes(page).count();

  const reponse = await page.goto('/selections?jeu=zz&categorie=zz');

  expect(reponse?.status()).toBe(200);
  await expect(cartes(page)).toHaveCount(toutes);
  await expect(jeux(page).locator('[aria-current]')).toHaveText('Tous les jeux');
});

test('indexation : un filtre n’est pas indexé', async ({ page }) => {
  const robots = async (adresse: string) => {
    await page.goto(adresse);
    const balise = page.locator('meta[name="robots"]');
    return (await balise.count()) ? balise.first().getAttribute('content') : '';
  };

  expect(await robots('/selections?categorie=open')).toContain('noindex');
  expect(await robots('/selections?jeu=TK8')).toContain('noindex');
  expect(await robots('/selections')).not.toContain('noindex');
});

test('filtres : chaque lien offre 44 px', async ({ page }) => {
  await page.goto('/selections');
  const liens = await page.locator('.c-category-filter').getByRole('link').all();

  expect(liens.length).toBeGreaterThan(5);
  expect(await zonesTropPetites(liens)).toEqual([]);
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('jeu, puis catégorie, puis tous les jeux', async ({ page }) => {
    await page.goto('/selections');
    const { nom, code } = await premierJeu(page);

    await jeux(page).getByRole('link', { name: nom, exact: true }).click();
    await expect(page).toHaveURL(`/selections?jeu=${code}`);
    for (const titre of await titres(page)) expect(titre).toContain(`${nom} — `);

    await categories(page).getByRole('link', { name: 'Open' }).click();
    await expect(page).toHaveURL(`/selections?jeu=${code}&categorie=open`);
    await expect(cartes(page).first()).toBeVisible();
    expect([...new Set(await titres(page))]).toEqual([`${nom} — Open`]);

    await jeux(page).getByRole('link', { name: 'Tous les jeux' }).click();
    await expect(page).toHaveURL('/selections?categorie=open');
    const restantes = await titres(page);
    expect(restantes.length).toBeGreaterThan(1);
    for (const titre of restantes) expect(titre).toContain(' — Open');
  });
});
