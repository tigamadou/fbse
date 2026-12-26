// Liste des jeux, avec les données de « make e2e-fixtures » (apps/api/apps/jeux/demo.py). Les noms et les compteurs
// sont lus par l'API.
import { type APIRequestContext, expect, type Page, test } from '@playwright/test';
import { verifierAccessibilite } from '../outils/accessibilite';
import { attendreHydratation } from '../outils/hydratation';

type Jeu = { slug: string; nom: string; tournois: number; joueurs: number };

const PAGES = [
  { prefixe: '', langue: 'fr', titre: 'Les jeux officiels', accueil: 'Accueil', courante: 'Jeux' },
  { prefixe: '/en', langue: 'en', titre: 'Official games', accueil: 'Home', courante: 'Games' },
];

const lireJeux = async (request: APIRequestContext, langue: string): Promise<Jeu[]> =>
  (await (await request.get(`/api/v1/jeux?langue=${langue}`)).json()).jeux;
const cartes = (page: Page) => page.locator('.p-jeux__grille > li');
const debordement = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const colonnes = async (page: Page) =>
  new Set(await cartes(page).evaluateAll((toutes) => toutes.map((li) => Math.round(li.getBoundingClientRect().x))))
    .size;

for (const { prefixe, langue, titre, accueil, courante } of PAGES) {
  test(`la liste en ${langue} : une carte par jeu de l’API, accessible, sans débordement`, async ({
    page,
    request,
  }, info) => {
    const jeux = await lireJeux(request, langue);
    const reponse = await page.goto(`${prefixe}/jeux`);

    expect(reponse?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', langue);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1')).toHaveText(titre);
    const fil = page.locator('main .c-breadcrumb');
    await expect(fil.getByRole('link', { name: accueil })).toHaveAttribute('href', prefixe || '/');
    await expect(fil.locator('[aria-current="page"]')).toHaveText(courante);

    await expect(cartes(page).locator('h2')).toHaveText(jeux.map(({ nom }) => nom));
    for (const [rang, jeu] of jeux.entries()) {
      const carte = cartes(page).nth(rang);
      await expect(carte.getByRole('link')).toHaveCount(1);
      await expect(carte.getByRole('link')).toHaveAttribute('href', `${prefixe}/jeux/${jeu.slug}`);
      const compteur = carte.locator('.c-game-card__tournois');
      await expect(compteur).toHaveCount(jeu.tournois > 0 ? 1 : 0);
      if (jeu.tournois > 0) await expect(compteur).toContainText(String(jeu.tournois));
      const inscrits = carte.locator('.c-game-card__joueurs');
      await expect(inscrits).toHaveCount(jeu.joueurs > 0 ? 1 : 0);
      if (jeu.joueurs > 0) await expect(inscrits).toContainText(String(jeu.joueurs));
    }
    await expect(page.getByRole('heading', { level: 2, name: 'Mobile Legends: Bang Bang' })).toBeVisible();

    expect(await colonnes(page)).toBe(page.viewportSize()!.width < 1024 ? 2 : 3);
    await verifierAccessibilite(page);
    expect(await debordement(page)).toBe(0);
    await page.screenshot({
      path: `resultats/captures/jeux-${langue}-${info.project.name}.png`,
      fullPage: true,
      style: 'nextjs-portal { display: none }',
    });

    // Un septième jeu actif, sans en créer un : la grille doit l'accueillir
    await attendreHydratation(page.locator('.p-jeux__grille'));
    await page.locator('.p-jeux__grille').evaluate((grille) => grille.append(grille.lastElementChild!.cloneNode(true)));
    await expect(cartes(page)).toHaveCount(jeux.length + 1);
    expect(await debordement(page)).toBe(0);
  });

  test(`la liste en ${langue} : adresses canonique et alternatives`, async ({ page }) => {
    await page.goto(`${prefixe}/jeux`);
    const adresse = async (selecteur: string) =>
      new URL((await page.locator(selecteur).getAttribute('href'))!).pathname;

    expect(await adresse('link[rel="canonical"]')).toBe(`${prefixe}/jeux`);
    expect(await adresse('link[rel="alternate"][hreflang="fr"]')).toBe('/jeux');
    expect(await adresse('link[rel="alternate"][hreflang="en"]')).toBe('/en/jeux');
  });
}

test('le clic sur une carte mène à la page du jeu', async ({ page, request }) => {
  const [premier] = await lireJeux(request, 'fr');
  await page.goto('/jeux');

  // La carte entière est le lien : on clique son centre, pas le titre
  await cartes(page).first().locator('.c-game-card').click();

  await expect(page).toHaveURL(`/jeux/${premier!.slug}`);
  await expect(page.locator('h1')).toHaveText(premier!.nom);
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('le lien d’une carte fonctionne', async ({ page, request }) => {
    const [premier] = await lireJeux(request, 'en');
    await page.goto('/en/jeux');

    await cartes(page).first().getByRole('link').click();

    await expect(page).toHaveURL(`/en/jeux/${premier!.slug}`);
    await expect(page.locator('h1')).toHaveText(premier!.nom);
  });
});

test('la grille est séparée de l’introduction', async ({ page }) => {
  await page.goto('/jeux');
  const bas = await page.locator('.p-jeux__introduction').evaluate((e) => e.getBoundingClientRect().bottom);
  const haut = await page.locator('.p-jeux__grille').evaluate((e) => e.getBoundingClientRect().top);

  expect(haut - bas).toBeGreaterThanOrEqual(20);
});
