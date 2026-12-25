// Page d'un jeu, avec les données de « make e2e-fixtures » (apps/api/apps/jeux/demo.py, et les tournois et communautés
// de démonstration). La démonstration n'a ni logo, ni bannière, ni visuel de jeu.
import { type APIRequestContext, expect, type Page, test } from '@playwright/test';
import { verifierAccessibilite } from '../outils/accessibilite';
import { attendreHydratation } from '../outils/hydratation';
import { zonesTropPetites } from '../outils/zone-tactile';

type Fiche = {
  slug: string;
  nom: string;
  presentation: string;
  lien: { prefixe: string; code: string };
  chiffres: { tournois: number; communautes: number };
  a_venir: unknown[];
  passes: unknown[];
  communautes: unknown[];
};

const COMPLET = 'tekken-8';
const RETIRE = 'duel-des-lagunes';
const TITRES = {
  fr: ['Chiffres', 'À propos', 'Tournois à venir', 'Communautés', 'Tournois passés'],
  en: ['Key figures', 'About', 'Upcoming tournaments', 'Communities', 'Past tournaments'],
};

const lireFiche = async (request: APIRequestContext, slug: string): Promise<Fiche> =>
  (await request.get(`/api/v1/jeux/${slug}?langue=fr`)).json();
const lireActifs = async (request: APIRequestContext): Promise<{ slug: string }[]> =>
  (await (await request.get('/api/v1/jeux?langue=fr')).json()).jeux;
const titresDesBlocs = (page: Page) => page.locator('main > :not(header) h2');
const debordement = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

/** Les chiffres s'animent : la capture et les mesures attendent leur valeur. */
async function attendreChiffres(page: Page): Promise<void> {
  for (const tuile of await page.locator('.c-stat-tile').all()) {
    await tuile.scrollIntoViewIfNeeded();
    const finale = (await tuile.locator('.u-sr-only').textContent())!;
    await expect(tuile.locator('[aria-hidden="true"]')).toHaveText(finale);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
}

const capturer = (page: Page, nom: string) =>
  page.screenshot({
    path: `resultats/captures/${nom}.png`,
    fullPage: true,
    style: 'nextjs-portal { display: none }',
  });

for (const { prefixe, langue, pegi } of [
  { prefixe: '', langue: 'fr', pegi: 'PEGI 12' },
  { prefixe: '/en', langue: 'en', pegi: 'PEGI 12' },
] as const) {
  test(`${prefixe}/jeux/${COMPLET} : tous les blocs, accessible, sans débordement`, async ({ page, request }, info) => {
    const reponse = await page.goto(`${prefixe}/jeux/${COMPLET}`);

    expect(reponse?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', langue);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1')).toHaveText('Tekken 8');
    await expect(page.locator('.c-game-header__banniere img')).toHaveCount(0);
    await expect(page.locator('.c-game-header__pegi')).toHaveText(pegi);
    const reglement = page.locator('.c-game-header__actions > a[download]');
    const fichier = await request.get((await reglement.getAttribute('href'))!);
    expect(fichier.status()).toBe(200);
    expect(fichier.headers()['content-type']).toContain('application/pdf');

    await expect(titresDesBlocs(page)).toHaveText(TITRES[langue]);
    await expect(page.locator('.c-stat-tile__valeur .u-sr-only')).toHaveText(['5', '2']);
    await expect(page.locator('.p-jeu__a-venir .c-tournament-list__ligne')).toHaveCount(3);
    await expect(page.locator('.p-jeu__communautes .c-community-list__ligne')).toHaveCount(2);
    await expect(page.locator('.p-jeu__passes .c-tournament-list__ligne')).toHaveCount(4);
    // Les pages des tournois et des communautés ne sont pas ouvertes : ni « Voir tout », ni lien
    await expect(page.locator('main a[href*="/tournois"], main a[href*="/communautes"]')).toHaveCount(0);

    await attendreChiffres(page);
    await verifierAccessibilite(page);
    expect(await debordement(page)).toBe(0);
    await page.evaluate(() => document.fonts.ready);
    const cibles = page.locator(
      '.c-game-header__actions a:visible, .c-game-header__actions button:visible, .p-jeu__tout',
    );
    expect(await zonesTropPetites(await cibles.all())).toEqual([]);
    await page.evaluate(() => window.scrollTo(0, 0));
    await capturer(page, `jeu-${COMPLET}-${langue}-${info.project.name}`);
  });
}

/** Rangées (mêmes ordonnées) des enfants d'une boîte qui n'en remplissent pas la largeur. */
const rangeesIncompletes = (page: Page, selecteur: string) =>
  page.locator(selecteur).evaluate((boite) => {
    const { left, right } = boite.getBoundingClientRect();
    const style = getComputedStyle(boite);
    const [debut, fin] = [left + parseFloat(style.paddingLeft), right - parseFloat(style.paddingRight)];
    const rangees = new Map<number, DOMRect[]>();
    for (const enfant of Array.from(boite.children)) {
      const cadre = enfant.getBoundingClientRect();
      const haut = Math.round(cadre.y);
      rangees.set(haut, [...(rangees.get(haut) ?? []), cadre]);
    }
    return [...rangees.values()].flatMap((cadres) => {
      const gauche = Math.min(...cadres.map((c) => c.left));
      const droite = Math.max(...cadres.map((c) => c.right));
      return Math.abs(gauche - debut) <= 1 && Math.abs(droite - fin) <= 1 ? [] : [`${gauche}–${droite}`];
    });
  });

const BLOCS = ['p-jeu__a-propos', 'p-jeu__a-venir', 'p-jeu__communautes'];

test('aucun trou, quels que soient les blocs présents', async ({ page }) => {
  for (let masque = 1; masque < 2 ** BLOCS.length; masque += 1) {
    const gardes = BLOCS.filter((_bloc, rang) => masque & (1 << rang));
    await page.goto(`/jeux/${COMPLET}`);
    // Retiré avant l’hydratation, un bloc serait remis par React
    await attendreHydratation(page.locator('.p-jeu__blocs'));
    await page.locator('.p-jeu__blocs > section').evaluateAll((sections, classes) => {
      for (const section of sections) {
        if (!classes.some((classe) => section.classList.contains(classe))) section.remove();
      }
    }, gardes);
    await expect(page.locator('.p-jeu__blocs > section')).toHaveCount(gardes.length);

    expect(await rangeesIncompletes(page, '.p-jeu__blocs'), gardes.join(' ')).toEqual([]);
  }
});

test('un seul chiffre prend la bande entière', async ({ page }) => {
  await page.goto(`/jeux/${COMPLET}`);
  await expect(page.locator('.p-jeu__chiffres > p')).toHaveCount(2);
  await attendreHydratation(page.locator('.p-jeu__chiffres'));
  expect(await rangeesIncompletes(page, '.p-jeu__chiffres')).toEqual([]);

  await page
    .locator('.p-jeu__chiffres > p')
    .last()
    .evaluate((tuile) => tuile.remove());

  expect(await rangeesIncompletes(page, '.p-jeu__chiffres')).toEqual([]);
});

test('chaque autre jeu actif : un titre par bloc présent, aucun bloc vide', async ({ page, request }, info) => {
  const autres = (await lireActifs(request)).filter(({ slug }) => slug !== COMPLET);
  expect(autres.length).toBeGreaterThan(0);

  for (const { slug } of autres) {
    const fiche = await lireFiche(request, slug);
    const presents = [
      fiche.chiffres.tournois + fiche.chiffres.communautes,
      fiche.presentation,
      fiche.a_venir.length,
      fiche.communautes.length,
      fiche.passes.length,
    ];
    await page.goto(`/jeux/${slug}`);

    await expect(page.locator('h1')).toHaveText(fiche.nom);
    await expect(titresDesBlocs(page)).toHaveText(TITRES.fr.filter((_titre, rang) => presents[rang]));
    await expect(page.locator('.p-jeu__bloc ul:empty, .p-jeu__chiffres:empty, .p-jeu__blocs:empty')).toHaveCount(0);
    expect(await debordement(page), slug).toBe(0);
    await attendreChiffres(page);
    await capturer(page, `jeu-${slug}-fr-${info.project.name}`);
  }
});

test('un jeu désactivé quitte la liste et l’accueil, sa page et son lien court restent', async ({
  page,
  request,
}, info) => {
  const fiche = await lireFiche(request, RETIRE);

  await page.goto('/jeux');
  await expect(page.locator(`a[href="/jeux/${RETIRE}"]`)).toHaveCount(0);
  await expect(page.getByRole('main').getByText(fiche.nom)).toHaveCount(0);
  await page.goto('/');
  await expect(page.locator('.c-games-coverflow')).toBeVisible();
  await expect(page.locator('.c-games-coverflow').getByText(fiche.nom)).toHaveCount(0);

  const reponse = await page.goto(`/jeux/${RETIRE}`);
  expect(reponse?.status()).toBe(200);
  await expect(page.getByText('Ce jeu ne fait plus partie des titres officiels.')).toBeVisible();
  await expect(page.getByText('Titre officiel FBSE')).toHaveCount(0);
  await verifierAccessibilite(page);
  expect(await debordement(page)).toBe(0);
  await capturer(page, `jeu-${RETIRE}-fr-${info.project.name}`);

  await page.goto(`/en/jeux/${RETIRE}`);
  await expect(page.getByText('This game is no longer an official title.')).toBeVisible();
  await expect(page.locator('.c-lang-notice')).toHaveCount(1);

  const court = await request.get(`/g/${fiche.lien.code}`, { maxRedirects: 0 });
  expect(court.headers()['location']).toMatch(new RegExp(`/jeux/${RETIRE}$`));
});

test('le lien court, le QR et les adresses absentes', async ({ request }) => {
  const court = await request.get('/g/tk8', { maxRedirects: 0 });

  expect(court.status()).toBeGreaterThanOrEqual(300);
  expect(court.status()).toBeLessThan(400);
  expect(court.headers()['location']).toMatch(/\/jeux\/tekken-8$/);
  for (const format of ['png', 'svg']) {
    expect((await request.get(`/qr/g/tk8.${format}`)).status(), format).toBe(200);
  }
  for (const adresse of ['/jeux/inconnu', '/en/jeux/inconnu', '/g/zzzz']) {
    expect((await request.get(adresse, { maxRedirects: 0 })).status(), adresse).toBe(404);
  }
});

test('sans visuel, l’aperçu de partage est l’image du site', async ({ page }) => {
  await page.goto(`/jeux/${COMPLET}`);

  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /\/partage\/defaut\.jpg$/);
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('le contenu se lit, les chiffres sont à leur valeur, le partage mène au QR', async ({ page }) => {
    await page.goto(`/jeux/${COMPLET}`);

    await expect(titresDesBlocs(page)).toHaveText(TITRES.fr);
    await expect(page.locator('.c-stat-tile__valeur [aria-hidden="true"]')).toHaveText(['5', '2']);
    await page.locator('.c-game-header__actions .c-share-panel__declencheur').click();

    await expect(page).toHaveURL(/\/qr\/g\/tk8$/);
    await expect(page.getByText('Scannez pour voir le jeu')).toBeVisible();
  });
});
