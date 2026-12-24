// Page des actualités, avec les données de « make e2e-fixtures ». Aucun titre, slug ni total n'est figé.
import { expect, type Locator, type Page, test } from '@playwright/test';
import { verifierAccessibilite } from '../outils/accessibilite';
import { attendreHydratation } from '../outils/hydratation';

const vedette = (page: Page) => page.locator('.p-actualites__vedette');
const cartes = (page: Page) => page.locator('.c-news-card');
const titres = (page: Page) => page.locator('.c-news-card__titre').allInnerTexts();
const champ = (page: Page) => page.getByRole('searchbox');
const filtre = (page: Page, nom: string) => page.locator('.c-category-filter').getByRole('link', { name: nom });
const debordement = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const boite = async (cible: Locator) => (await cible.boundingBox())!;

/** Marque la page : un rechargement complet l'efface. */
const marquer = (page: Page) => page.evaluate(() => Object.assign(window, { marque: true }));
const marquee = (page: Page) => page.evaluate(() => 'marque' in window);

async function pageSuivante(page: Page): Promise<void> {
  // Sous 768 px, seules les flèches sont affichées
  const nom = page.viewportSize()!.width < 768 ? 'Page suivante' : 'Page 2';
  await page.getByRole('navigation', { name: 'Pagination' }).getByRole('link', { name: nom, exact: true }).click();
}

for (const { adresse, langue } of [
  { adresse: '/actualites', langue: 'fr' },
  { adresse: '/en/actualites', langue: 'en' },
]) {
  test(`${adresse} : 200, accessible, sans débordement`, async ({ page }, info) => {
    const reponse = await page.goto(adresse);

    expect(reponse?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', langue);
    await expect(vedette(page)).toBeVisible();
    await expect(cartes(page)).toHaveCount(6);
    await verifierAccessibilite(page);
    expect(await debordement(page)).toBe(0);
    await page.screenshot({
      path: `resultats/captures/actualites-${langue}-${info.project.name}.png`,
      fullPage: true,
    });
  });
}

test('mise en page', async ({ page }) => {
  await page.goto('/actualites');
  const largeur = page.viewportSize()!.width;
  const positions = await cartes(page).evaluateAll((toutes) => toutes.map((c) => c.getBoundingClientRect().x));

  expect(new Set(positions.map(Math.round)).size).toBe(largeur < 768 ? 1 : largeur < 1024 ? 2 : 3);
  expect((await boite(page.locator('main .l-container'))).width).toBeLessThanOrEqual(1440);
  const filtres = await boite(page.locator('.c-category-filter'));
  const recherche = await boite(page.getByRole('search'));
  if (largeur < 768) {
    const carte = cartes(page).first();
    const media = await boite(carte.locator('.c-news-card__media'));
    const titre = await boite(carte.locator('.c-news-card__titre'));
    expect(media.x + media.width).toBeLessThanOrEqual(titre.x);
    expect(recherche.y).toBeGreaterThanOrEqual(filtres.y + filtres.height);
    await expect(page.locator('.p-actualites__vedette-chapo')).toBeHidden();
  } else {
    // La grille garde sa distance avec la barre des filtres
    await expect(page.locator('.p-actualites__grille')).toHaveCSS('padding-top', '28px');
    const media = await boite(page.locator('.p-actualites__vedette-media'));
    const titre = await boite(page.locator('.p-actualites__vedette-titre'));
    expect(media.x + media.width).toBeLessThanOrEqual(titre.x);
    await expect(page.locator('.p-actualites__vedette-chapo')).toBeVisible();
  }
});

test('un filtre change la liste sans recharger', async ({ page }) => {
  await page.goto('/actualites');
  await attendreHydratation(filtre(page, 'Institution'));
  await marquer(page);

  await filtre(page, 'Institution').click();

  await expect(page).toHaveURL('/actualites?categorie=institution');
  await expect(filtre(page, 'Institution')).toHaveAttribute('aria-current', 'true');
  await expect(vedette(page)).toHaveCount(0);
  const categories = await page.locator('.c-news-card__categorie').allTextContents();
  expect(categories.length).toBeGreaterThan(0);
  expect(new Set(categories)).toEqual(new Set(['Institution']));
  expect(await marquee(page)).toBe(true);
});

test('recherche combinée au filtre', async ({ page }) => {
  await page.goto('/actualites');
  await attendreHydratation(champ(page));
  await marquer(page);
  await filtre(page, 'Sélection nationale').click();
  await expect(page).toHaveURL('/actualites?categorie=selection');

  await champ(page).fill('selection');
  await champ(page).press('Enter');

  await expect(page).toHaveURL('/actualites?categorie=selection&q=selection');
  await expect(vedette(page)).toHaveCount(0);
  await expect(page.getByRole('status').filter({ hasText: /résultat/ })).toHaveCount(1);
  const textes = await page.locator('.c-news-card__titre, .c-news-card__chapo').allTextContents();
  expect(textes.join(' ').toLowerCase()).toContain('sélection');
  await expect(champ(page)).toBeFocused();
  expect(await marquee(page)).toBe(true);
});

test('effacer vide le champ, le retour arrière le remplit', async ({ page }) => {
  await page.goto('/actualites?q=zzzzqx');
  await expect(champ(page)).toHaveValue('zzzzqx');
  await expect(cartes(page)).toHaveCount(0);
  const effacer = page.getByRole('link', { name: 'Effacer le filtre et la recherche' });
  await attendreHydratation(champ(page));

  await effacer.click();

  await expect(page).toHaveURL('/actualites');
  await expect(champ(page)).toHaveValue('');
  await expect(cartes(page)).toHaveCount(6);
  await page.goBack();
  await expect(page).toHaveURL('/actualites?q=zzzzqx');
  await expect(champ(page)).toHaveValue('zzzzqx');
});

test('pagination', async ({ page }) => {
  await page.goto('/actualites');
  const premiere = await titres(page);
  const enVedette = await page.locator('.p-actualites__vedette-titre').innerText();

  await pageSuivante(page);

  await expect(page).toHaveURL('/actualites?page=2');
  await expect(vedette(page)).toHaveCount(0);
  await expect(cartes(page)).toHaveCount(6);
  const seconde = await titres(page);
  expect(seconde.filter((titre) => premiere.includes(titre))).toEqual([]);
  // La grande image n'est répétée dans aucune page
  const resume = await page.locator('.c-pagination__resume').innerText();
  const pages = Math.ceil(Number(/sur (\d+)/.exec(resume)![1]) / 6);
  for (let numero = 1; numero <= pages; numero += 1) {
    await page.goto(`/actualites?page=${numero}`);
    expect(await titres(page), `page ${numero}`).not.toContain(enVedette);
  }
});

for (const requete of ['?categorie=xx&page=9999&q=', '?categorie=competition&page=9999']) {
  test(`paramètres invalides ${requete} : ramenés à une valeur valable`, async ({ page }) => {
    const reponse = await page.goto(`/actualites${requete}`);

    expect(reponse?.status()).toBe(200);
    expect(await cartes(page).count()).toBeGreaterThan(0);
    // La dernière page : son dernier élément est le total, et « suivante » est inactive
    await expect(page.locator('.c-pagination__resume')).toHaveText(/–(\d+) sur \1 articles/);
    await expect(page.locator('.c-pagination a[aria-label="Page suivante"]')).toHaveCount(0);
  });
}

test('indexation : un filtre ou une recherche n’est pas indexé', async ({ page }) => {
  const robots = async (adresse: string) => {
    await page.goto(adresse);
    const balise = page.locator('meta[name="robots"]');
    return (await balise.count()) ? balise.first().getAttribute('content') : '';
  };
  expect(await robots('/actualites?categorie=institution')).toContain('noindex');
  expect(await robots('/actualites?q=coupe')).toContain('noindex');
  expect(await robots('/actualites')).not.toContain('noindex');
  expect(await robots('/actualites?page=2')).not.toContain('noindex');
});

test('aucun lien vers une fiche absente', async ({ page, request }) => {
  await page.goto('/actualites');
  const liens = await page.locator('main a[href]').evaluateAll((ancres) => ancres.map((a) => a.getAttribute('href')!));

  expect(liens.length).toBeGreaterThan(5);
  for (const lien of new Set(liens)) expect((await request.get(lien, { maxRedirects: 0 })).status(), lien).toBe(200);
});

/** Liste les ancêtres qui rognent un anneau posé à 4 px autour de la boîte. */
const rognures = (cible: Locator) =>
  cible.evaluate((element) => {
    const { left, top, right, bottom } = element.getBoundingClientRect();
    const fautifs: string[] = [];
    for (let parent = element.parentElement; parent; parent = parent.parentElement) {
      if (parent === document.body || parent === document.documentElement) break;
      if (getComputedStyle(parent).overflow === 'visible') continue;
      const p = parent.getBoundingClientRect();
      if (left - 4 < p.left || top - 4 < p.top || right + 4 > p.right || bottom + 4 > p.bottom) {
        fautifs.push(parent.className);
      }
    }
    if (left < 4 || right > document.documentElement.clientWidth - 4) fautifs.push('bord de la fenêtre');
    return fautifs;
  });

/** Tabulation jusqu'à la cible : « focus() » ne donne pas toujours « :focus-visible ». */
async function atteindre(page: Page, cible: Locator): Promise<void> {
  for (let i = 0; i < 40; i += 1) {
    await page.keyboard.press('Tab');
    if (await cible.evaluate((e) => e === document.activeElement)) return;
  }
  throw new Error('cible jamais atteinte au clavier');
}

test('anneau de focus entier sur la grande image et sur une carte', async ({ page }) => {
  await page.goto('/actualites');
  const grande = page.locator('a.p-actualites__vedette');

  await atteindre(page, grande);
  await expect(grande).toHaveCSS('outline-style', 'solid');
  expect(await rognures(grande)).toEqual([]);

  const carte = cartes(page).first();
  const lien = carte.locator('.c-news-card__lien');
  await atteindre(page, lien);
  // L'anneau de la carte est celui du lien étendu
  expect(await lien.evaluate((e) => getComputedStyle(e, '::after').outlineStyle)).toBe('solid');
  expect(await rognures(carte)).toEqual([]);
});

test('un clic sur la grande image ouvre l’article', async ({ page }) => {
  await page.goto('/actualites');
  const titre = await page.locator('.p-actualites__vedette-titre').innerText();
  const href = await page.locator('a.p-actualites__vedette').getAttribute('href');

  await page.locator('.p-actualites__vedette-media').click();

  await expect(page).toHaveURL(href!);
  await expect(page.locator('h1')).toHaveText(titre, { ignoreCase: true });
});

test('un clic sur la photo d’une carte ouvre l’article', async ({ page }) => {
  await page.goto('/actualites');
  const carte = cartes(page).first();
  const titre = await carte.locator('.c-news-card__titre').innerText();
  const href = await carte.locator('.c-news-card__lien').getAttribute('href');
  await carte.scrollIntoViewIfNeeded();
  const media = await boite(carte.locator('.c-news-card__media'));

  // La photo est sous le lien étendu : on clique à l'endroit, pas sur l'élément
  await page.mouse.click(media.x + media.width / 2, media.y + media.height / 2);

  await expect(page).toHaveURL(href!);
  await expect(page.locator('h1')).toHaveText(titre, { ignoreCase: true });
});

test('filtre, recherche puis page 2 : les deux critères sont gardés', async ({ page }) => {
  await page.goto('/actualites');
  await attendreHydratation(champ(page));
  await filtre(page, 'Compétition').click();
  await expect(page).toHaveURL('/actualites?categorie=competition');
  await champ(page).fill('a');
  await champ(page).press('Enter');
  await expect(page).toHaveURL('/actualites?categorie=competition&q=a');
  await expect(cartes(page)).toHaveCount(6);
  const premiere = await titres(page);

  await pageSuivante(page);

  await expect(page).toHaveURL('/actualites?categorie=competition&q=a&page=2');
  await expect(champ(page)).toHaveValue('a');
  await expect(filtre(page, 'Compétition')).toHaveAttribute('aria-current', 'true');
  await expect(vedette(page)).toHaveCount(0);
  expect(await cartes(page).count()).toBeGreaterThan(0);
  expect((await titres(page)).filter((titre) => premiere.includes(titre))).toEqual([]);
  const categories = await page.locator('.c-news-card__categorie').allTextContents();
  expect(new Set(categories)).toEqual(new Set(['Compétition']));
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('filtre, recherche puis page suivante', async ({ page }) => {
    await page.goto('/actualites');
    await filtre(page, 'Compétition').click();
    await expect(page).toHaveURL('/actualites?categorie=competition');
    await expect(vedette(page)).toHaveCount(0);

    await champ(page).fill('e');
    await page.getByRole('search').getByRole('button', { name: 'Rechercher' }).click();
    await expect(page).toHaveURL('/actualites?categorie=competition&q=e');
    await expect(champ(page)).toHaveValue('e');
    expect(await cartes(page).count()).toBeGreaterThan(0);

    await page.goto('/actualites');
    const premiere = await titres(page);
    await pageSuivante(page);
    await expect(page).toHaveURL('/actualites?page=2');
    expect((await titres(page)).filter((titre) => premiere.includes(titre))).toEqual([]);
  });
});
