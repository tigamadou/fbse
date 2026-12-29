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
  chiffres: { tournois: number; joueurs: number; teams: number; communautes: number };
  a_venir: unknown[];
  passes: unknown[];
  communautes: unknown[];
  teams: { nom: string; membres: number }[];
};

const COMPLET = 'tekken-8';
const RETIRE = 'duel-des-lagunes';
const TITRES = {
  fr: ['Chiffres', 'À propos', 'Tournois à venir', 'Teams actives', 'Communautés', 'Tournois passés'],
  en: ['Key figures', 'About', 'Upcoming tournaments', 'Active teams', 'Communities', 'Past tournaments'],
};

const lireFiche = async (request: APIRequestContext, slug: string): Promise<Fiche> =>
  (await request.get(`/api/v1/jeux/${slug}?langue=fr`)).json();
const lireActifs = async (request: APIRequestContext): Promise<{ slug: string }[]> =>
  (await (await request.get('/api/v1/jeux?langue=fr')).json()).jeux;
/** Les valeurs de la bande, dans l'ordre des tuiles : un chiffre nul n'en a pas. */
const valeurs = ({ chiffres }: Fiche) =>
  [chiffres.tournois, chiffres.joueurs, chiffres.teams, chiffres.communautes].filter((n) => n > 0).map(String);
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
    const fiche = await lireFiche(request, COMPLET);
    expect(valeurs(fiche)).toHaveLength(4);
    await expect(page.locator('.c-stat-tile__valeur .u-sr-only')).toHaveText(valeurs(fiche));
    expect(fiche.teams.length).toBeGreaterThan(0);
    expect(fiche.teams.length).toBeLessThanOrEqual(4);
    await expect(page.locator('.p-jeu__teams .c-team-list__nom')).toHaveText(fiche.teams.map(({ nom }) => nom));
    await expect(page.locator('.p-jeu__a-venir .c-tournament-list__ligne')).toHaveCount(3);
    expect(fiche.communautes).toHaveLength(3);
    await expect(page.locator('.p-jeu__communautes .c-community-list__ligne')).toHaveCount(fiche.communautes.length);
    await expect(page.locator('.p-jeu__passes .c-tournament-list__ligne')).toHaveCount(4);
    for (const [bloc, suite, nombre] of [
      ['a-venir', '', 3],
      ['passes', '&statut=termine', 4],
    ] as const) {
      const tout = page.locator(`.p-jeu__${bloc} .p-jeu__tout`);
      await expect(tout).toHaveAttribute('href', `${prefixe}/tournois?jeu=${COMPLET}${suite}`);
      const lignes = page.locator(`.p-jeu__${bloc} a.c-tournament-list__ligne`);
      await expect(lignes).toHaveCount(nombre);
      for (const ligne of await lignes.all()) {
        const href = (await ligne.getAttribute('href'))!;
        expect(href.startsWith(`${prefixe}/tournois/`), href).toBe(true);
        expect((await request.get(href, { maxRedirects: 0 })).status(), href).toBe(200);
      }
    }
    await expect(page.locator('.p-jeu__communautes .p-jeu__tout')).toHaveAttribute(
      'href',
      `${prefixe}/communautes?jeu=${COMPLET}`,
    );
    const lignes = page.locator('.p-jeu__communautes a.c-community-list__ligne');
    await expect(lignes).toHaveCount(fiche.communautes.length);
    for (const ligne of await lignes.all()) {
      const href = (await ligne.getAttribute('href'))!;
      expect(href.startsWith(`${prefixe}/communautes/`), href).toBe(true);
      expect((await request.get(href, { maxRedirects: 0 })).status(), href).toBe(200);
    }
    await expect(page.locator('.p-jeu__teams .p-jeu__tout')).toHaveAttribute('href', `${prefixe}/teams?jeu=${COMPLET}`);
    const vignettes = page.locator('.p-jeu__teams a.c-team-list__ligne');
    await expect(vignettes).toHaveCount(fiche.teams.length);
    for (const vignette of await vignettes.all()) {
      const href = (await vignette.getAttribute('href'))!;
      expect(href.startsWith(`${prefixe}/teams/`), href).toBe(true);
      expect((await request.get(href, { maxRedirects: 0 })).status(), href).toBe(200);
    }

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

const BLOCS = ['p-jeu__a-propos', 'p-jeu__a-venir', 'p-jeu__teams', 'p-jeu__communautes'];

/**
 * Mesure chaque sous-ensemble non vide des enfants d'une boîte, sur un seul chargement : ils sont retirés puis remis
 * dans le DOM, après l'hydratation (avant elle, React les remettrait).
 */
async function chaqueSousEnsemble(
  page: Page,
  selecteur: string,
  nombre: number,
  mesurer: (rangs: number[]) => Promise<void>,
): Promise<void> {
  await page.goto(`/jeux/${COMPLET}`);
  const boite = page.locator(selecteur);
  await expect(boite.locator('> *')).toHaveCount(nombre);
  await attendreHydratation(boite);
  const enfants = await boite.evaluateHandle((element) => Array.from(element.children));

  for (let masque = 1; masque < 2 ** nombre; masque += 1) {
    const rangs = Array.from({ length: nombre }, (_, rang) => rang).filter((rang) => masque & (1 << rang));
    await boite.evaluate(
      (element, { tous, gardes }) => element.replaceChildren(...tous.filter((_enfant, rang) => gardes.includes(rang))),
      { tous: enfants, gardes: rangs },
    );
    await expect(boite.locator('> *')).toHaveCount(rangs.length);
    await mesurer(rangs);
  }
}

test('aucun trou, quels que soient les blocs présents', async ({ page }) => {
  await chaqueSousEnsemble(page, '.p-jeu__blocs', BLOCS.length, async (rangs) => {
    const gardes = rangs.map((rang) => BLOCS[rang]).join(' ');

    expect(await rangeesIncompletes(page, '.p-jeu__blocs'), gardes).toEqual([]);
  });
});

test('aucun trou dans la bande des chiffres, quelles que soient les tuiles présentes', async ({ page }) => {
  const etroit = page.viewportSize()!.width < 768;

  await chaqueSousEnsemble(page, '.p-jeu__chiffres', 4, async (rangs) => {
    expect(await rangeesIncompletes(page, '.p-jeu__chiffres'), rangs.join(' ')).toEqual([]);
    const hauts = await page
      .locator('.p-jeu__chiffres > p')
      .evaluateAll((tuiles) => tuiles.map((tuile) => Math.round(tuile.getBoundingClientRect().y)));
    expect(new Set(hauts).size, rangs.join(' ')).toBe(etroit ? Math.ceil(rangs.length / 2) : 1);
  });
});

test('chaque autre jeu actif : un titre par bloc présent, aucun bloc vide', async ({ page, request }, info) => {
  const autres = (await lireActifs(request)).filter(({ slug }) => slug !== COMPLET);
  expect(autres.length).toBeGreaterThan(0);

  for (const { slug } of autres) {
    const fiche = await lireFiche(request, slug);
    const presents = [
      valeurs(fiche).length,
      fiche.presentation,
      fiche.a_venir.length,
      fiche.teams.length,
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
  // Les annuaires filtrés n'ont pas de jeu désactivé. Celui-ci n'a aucune communauté en démonstration : leur
  // « Voir tout » absent est prouvé par « jeux/[slug]/page.test.tsx »
  await expect(page.locator('.p-jeu__teams .p-jeu__tout')).toHaveCount(0);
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

test('« Voir tout » des teams mène à l’annuaire filtré sur le jeu', async ({ page, request }) => {
  const fiche = await lireFiche(request, COMPLET);
  await page.goto(`/jeux/${COMPLET}`);
  await page.locator('.p-jeu__teams .p-jeu__tout').click();

  await expect(page).toHaveURL(`/teams?jeu=${COMPLET}`);
  await expect(page.locator('.c-filter-chips__puce')).toHaveText(/Tekken 8/);
  await expect(page.locator('.p-teams__total')).toHaveText(new RegExp(`^${fiche.chiffres.teams}\\s`));
});

test('sans visuel, l’aperçu de partage est l’image du site', async ({ page }) => {
  await page.goto(`/jeux/${COMPLET}`);

  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /\/partage\/defaut\.jpg$/);
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('le contenu se lit, les chiffres sont à leur valeur, le partage mène au QR', async ({ page, request }) => {
    const fiche = await lireFiche(request, COMPLET);
    await page.goto(`/jeux/${COMPLET}`);

    await expect(titresDesBlocs(page)).toHaveText(TITRES.fr);
    await expect(page.locator('.c-stat-tile__valeur [aria-hidden="true"]')).toHaveText(valeurs(fiche));
    await expect(page.locator('.c-team-list__nom')).toHaveText(fiche.teams.map(({ nom }) => nom));
    await page.locator('.c-game-header__actions .c-share-panel__declencheur').click();

    await expect(page).toHaveURL(/\/qr\/g\/tk8$/);
    await expect(page.getByText('Scannez pour voir le jeu')).toBeVisible();
  });
});
