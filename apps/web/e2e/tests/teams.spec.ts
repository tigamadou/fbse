// Annuaire des teams, avec les données de « make e2e-fixtures » (apps/api/apps/teams/demo.py). Les attendus sont lus
// dans l'API : seuls les cas voulus sont nommés.
import { type APIRequestContext, expect, type Page, test } from '@playwright/test';
import { verifierAccessibilite } from '../outils/accessibilite';
import { attendreHydratation } from '../outils/hydratation';
import { zonesTropPetites } from '../outils/zone-tactile';

type Annuaire = {
  base: number;
  total: number;
  teams: { slug: string; nom: string; creation: string | null }[];
};

const PAR_PAGE = 12;
const CHEMIN = '/teams';

const lire = async (request: APIRequestContext, requete = ''): Promise<Annuaire> =>
  (await request.get(`/api/v1/teams${requete}`)).json();
const attendus = ({ teams }: Annuaire) => teams.map(({ nom }) => nom);
/** Les noms affichés : ceux des cartes, ou ceux du tableau, jamais les deux. */
const noms = (page: Page) => page.locator('.c-team-directory .c-card__lien:visible, .c-team-directory__lien:visible');
const total = (page: Page) => page.locator('.p-teams__total');
const puces = (page: Page) => page.locator('.c-filter-chips__puce');
const parametres = (page: Page) => Object.fromEntries(new URL(page.url()).searchParams);
const debordement = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const largeur = (page: Page) => page.viewportSize()!.width;
const liste = (page: Page, nom: string) => page.locator(`.c-directory-filters__liste[name="${nom}"]`);
const libelleTotal = (n: number) => new RegExp(`^${n}\\steams? référencées?$`);
const libelleFiltre = (n: number) => new RegExp(`^${n}\\srésultats?$`);

/** Le tri : une feuille à ouvrir sous 768 px, des liens dans la page au-delà. */
async function ouvrirTri(page: Page): Promise<void> {
  if (largeur(page) < 768) await page.getByRole('button', { name: /^(Trier|Sort)/ }).click();
}

for (const { prefixe, langue, accueil } of [
  { prefixe: '', langue: 'fr', accueil: 'Accueil' },
  { prefixe: '/en', langue: 'en', accueil: 'Home' },
] as const) {
  test(`${prefixe}${CHEMIN} : la première page, accessible, sans débordement`, async ({ page, request }, info) => {
    const annuaire = await lire(request);
    const reponse = await page.goto(`${prefixe}${CHEMIN}`);

    expect(reponse?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', langue);
    await expect(page.locator('h1')).toHaveText('Teams');
    await expect(page.locator('.c-breadcrumb__etape')).toContainText([accueil, 'Teams']);
    await expect(total(page)).toContainText(String(annuaire.base));
    expect(annuaire.base).toBeGreaterThan(PAR_PAGE);
    expect(annuaire.teams).toHaveLength(PAR_PAGE);
    await expect(noms(page)).toHaveText(attendus(annuaire));
    await expect(page.locator('.c-alphabet-index')).toHaveCount(0);
    await verifierAccessibilite(page);
    expect(await debordement(page)).toBe(0);
    await page.screenshot({
      path: `resultats/captures/teams-${langue}-${info.project.name}.png`,
      fullPage: true,
      style: 'nextjs-portal { display: none }',
    });
  });
}

test('la recherche porte sur le nom et le tag', async ({ page }) => {
  await page.goto(CHEMIN);
  const champ = page.getByRole('searchbox');
  await attendreHydratation(champ);
  await champ.fill('ctn');
  await champ.press('Enter');

  await expect(page).toHaveURL(/q=ctn/);
  await expect(noms(page)).toHaveText(['Cotonou Titans']);
  await expect(total(page)).toHaveText(libelleFiltre(1));
});

for (const [nom, valeur] of [
  ['jeu', 'tekken-8'],
  ['ville', 'Cotonou'],
  ['departement', 'littoral'],
  ['club', 'affilie'],
] as const) {
  test(`le filtre « ${nom} » seul, puis sa puce le retire`, async ({ page, request }) => {
    const filtre = await lire(request, `?${nom}=${valeur}`);
    const base = await lire(request);
    expect(filtre.total).toBeLessThan(base.total);
    await page.goto(CHEMIN);
    await attendreHydratation(liste(page, nom));
    if (largeur(page) < 1024) await page.getByRole('button', { name: 'Filtres', exact: true }).click();
    await liste(page, nom).selectOption(valeur);

    await expect(page).toHaveURL(new RegExp(`${nom}=${valeur}`));
    await expect(total(page)).toHaveText(libelleFiltre(filtre.total));
    await expect(noms(page)).toHaveText(attendus(filtre));
    await expect(puces(page)).toHaveCount(1);
    // Sous 1024 px, le volet resté ouvert couvre la puce
    await page.keyboard.press('Escape');
    await page.locator('.c-filter-chips__lien').first().click();

    await expect(page).toHaveURL(/\/teams$/);
    await expect(total(page)).toHaveText(libelleTotal(base.base));
  });
}

test('filtres cumulés : chaque puce retire le sien, « Tout effacer » revient à l’annuaire', async ({
  page,
  request,
}) => {
  const cumul = 'jeu=tekken-8&ville=Cotonou&club=affilie';
  const attendu = await lire(request, `?${cumul}`);
  expect(attendus(attendu)).toContain('Cotonou Titans');
  await page.goto(`${CHEMIN}?${cumul}`);

  await expect(noms(page)).toHaveText(attendus(attendu));
  await expect(puces(page)).toHaveText([/Tekken 8/, /Cotonou/, /Affiliées à un club/]);
  for (const [rang, retire] of ['jeu', 'ville', 'club'].entries()) {
    const href = await page.locator('.c-filter-chips__lien').nth(rang).getAttribute('href');
    const restant = new URL(href!, 'http://site').searchParams;
    expect(restant.has(retire)).toBe(false);
    expect([...restant.keys()]).toHaveLength(2);
  }
  await page.locator('.c-filter-chips__tout').click();

  await expect(page).toHaveURL(/\/teams$/);
  await expect(puces(page)).toHaveCount(0);
});

test('pagination : la page 2 diffère de la première, et une page hors bornes montre la dernière', async ({
  page,
  request,
}) => {
  const [premiere, deuxieme] = [await lire(request), await lire(request, '?page=2')];
  expect(Math.ceil(premiere.total / PAR_PAGE)).toBe(2);
  expect(attendus(deuxieme)).not.toEqual(attendus(premiere));

  await page.goto(CHEMIN);
  await page.locator('.c-pagination__liste a[href$="page=2"]:visible').first().click();
  await expect(page).toHaveURL(/page=2/);
  await expect(noms(page)).toHaveText(attendus(deuxieme));

  await page.goto(`${CHEMIN}?page=999`);
  await expect(noms(page)).toHaveText(attendus(deuxieme));
});

test('le tri par nom et par ancienneté, dans les deux sens, à toute largeur', async ({ page, request }) => {
  for (const [libelle, requete] of [
    ['Nom, Z à A', '?sens=desc'],
    ['Les plus anciennes', '?tri=anciennete'],
    ['Les plus récentes', '?tri=anciennete&sens=desc'],
  ] as const) {
    await page.goto(CHEMIN);
    await ouvrirTri(page);
    await page.getByRole('link', { name: libelle }).click();
    await expect(page.locator('.c-directory-filters__lien[aria-current="true"]')).toHaveText(libelle);
    await expect(noms(page)).toHaveText(attendus(await lire(request, requete)));
  }
});

test('sans date de création, une team vient à la fin dans les deux sens', async ({ request }) => {
  for (const requete of ['?tri=anciennete&page=2', '?tri=anciennete&sens=desc&page=2']) {
    expect((await lire(request, requete)).teams.at(-1)?.creation, requete).toBeNull();
  }
});

test('la bascule Cartes / Tableau, à partir de 768 px', async ({ page }) => {
  await page.goto(CHEMIN);
  const bascule = page.locator('.c-view-switch');
  if (largeur(page) < 768) {
    await expect(bascule).toBeHidden();
    return;
  }
  // Les cartes d'une rangée ont la même hauteur
  const hauteurs = await page.locator('.c-team-directory__liste .c-card').evaluateAll((cartes) => {
    const rangees = new Map<number, Set<number>>();
    for (const carte of cartes) {
      const { y, height } = carte.getBoundingClientRect();
      rangees.set(Math.round(y), (rangees.get(Math.round(y)) ?? new Set()).add(Math.round(height)));
    }
    return [...rangees.values()].map((tailles) => tailles.size);
  });
  expect(new Set(hauteurs)).toEqual(new Set([1]));
  await bascule.getByRole('link', { name: 'Tableau' }).click();

  await expect(page).toHaveURL(/vue=tableau/);
  await expect(page.locator('.c-team-directory__tableau')).toBeVisible();
});

// Aucune colonne coupée au bord du cadre : à partir de 768 px, le tableau se lit sans défiler
test('le tableau tient dans la largeur, et suit les filtres sans second filet', async ({ page }) => {
  test.skip(largeur(page) < 768, 'Le tableau n’existe qu’à partir de 768 px');
  for (const prefixe of ['', '/en']) {
    await page.goto(`${prefixe}${CHEMIN}?vue=tableau`);
    const cadre = page.getByRole('region').filter({ has: page.locator('table') });

    expect(await cadre.evaluate((e) => e.scrollWidth - e.clientWidth), prefixe).toBe(0);
    const barre = (await page.locator('main [class$="__barre"]').boundingBox())!;
    if (largeur(page) >= 1024) {
      expect((await cadre.boundingBox())!.y - (barre.y + barre.height), prefixe).toBeLessThanOrEqual(1);
    }
  }
});

test('volet « Filtres » sous 1024 px, listes dans la page au-delà', async ({ page }) => {
  await page.goto(CHEMIN);
  const bouton = page.getByRole('button', { name: 'Filtres', exact: true });
  if (largeur(page) < 1024) {
    await expect(liste(page, 'jeu')).toBeHidden();
    expect(await zonesTropPetites([bouton])).toEqual([]);
  } else {
    await expect(liste(page, 'jeu')).toBeVisible();
    await expect(bouton).toBeHidden();
  }
});

for (const [prefixe, message, action] of [
  ['', 'Aucune team trouvée pour « zzzz »', 'Tout effacer'],
  ['/en', 'No team found for “zzzz”', 'Clear all'],
] as const) {
  test(`${prefixe}${CHEMIN}?q=zzzz : un message, et un lien qui efface tout`, async ({ page }) => {
    await page.goto(`${prefixe}${CHEMIN}?q=zzzz`);

    await expect(page.locator('.c-empty-state__titre')).toHaveText(message);
    await verifierAccessibilite(page);
    expect(await debordement(page)).toBe(0);
    await page.locator('.c-empty-state').getByRole('link', { name: action }).click();

    await expect(page).toHaveURL(new RegExp(`${prefixe}/teams$`));
  });
}

test('des valeurs hostiles : 200, aucune erreur, et les valeurs inconnues ne filtrent rien', async ({
  page,
  request,
}) => {
  const erreurs: string[] = [];
  page.on('pageerror', (erreur) => erreurs.push(erreur.message));
  page.on('console', (message) => {
    if (message.type() === 'error') erreurs.push(message.text());
  });
  const { base } = await lire(request);

  for (const requete of ['?q=%25_%27%22%3Cscript%3E', '?q=%00', `?ville=${'a'.repeat(61)}`]) {
    expect((await page.goto(`${CHEMIN}${requete}`))?.status(), requete).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
  }
  const inconnues = '?page=abc&jeu=inconnu&departement=..&ville=inconnue&club=x&sens=x&tri=y&vue=z';
  expect((await page.goto(`${CHEMIN}${inconnues}`))?.status()).toBe(200);
  await expect(total(page)).toHaveText(libelleTotal(base));
  await expect(page.locator('.c-filter-chips')).toHaveCount(0);
  expect(erreurs).toEqual([]);
});

test('une valeur existante mais non proposée ne filtre rien', async ({ request }) => {
  const { total: tous } = await lire(request);
  // La ville de la seule team sans membre reste proposée : seul le jeu désactivé ne l'est pas
  expect((await lire(request, '?jeu=duel-des-lagunes')).total).toBe(tous);
});

test('seuls la recherche et les filtres retirent la page de l’index', async ({ page }) => {
  for (const requete of ['?q=a', '?jeu=tekken-8', '?ville=Cotonou', '?departement=littoral', '?club=affilie']) {
    await page.goto(`${CHEMIN}${requete}`);
    await expect(page.locator('meta[name="robots"]'), requete).toHaveAttribute('content', /noindex/);
  }
  for (const requete of ['', '?page=2', '?tri=anciennete&sens=desc', '?vue=tableau', '?jeu=inconnu']) {
    await page.goto(`${CHEMIN}${requete}`);
    await expect(page.locator('meta[name="robots"][content*="noindex"]'), requete).toHaveCount(0);
  }
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('recherche et filtres par envoi, tri, vue et pages par leurs liens', async ({ page }) => {
    await page.goto(CHEMIN);
    await page.getByRole('searchbox').fill('o');
    await page.getByRole('button', { name: 'Rechercher' }).click();
    await expect(page).toHaveURL(/q=o/);

    if (largeur(page) < 1024) await page.getByRole('button', { name: 'Filtres', exact: true }).click();
    await liste(page, 'ville').selectOption('Cotonou');
    await page.getByRole('button', { name: 'Appliquer' }).click();
    await expect(page).toHaveURL(/ville=Cotonou/);
    expect(parametres(page)).toMatchObject({ q: 'o', ville: 'Cotonou' });

    await ouvrirTri(page);
    await page.getByRole('link', { name: 'Les plus récentes' }).click();
    await expect(page).toHaveURL(/sens=desc/);
    expect(parametres(page)).toMatchObject({ q: 'o', ville: 'Cotonou', tri: 'anciennete', sens: 'desc' });

    if (largeur(page) >= 768) {
      await page.locator('.c-view-switch').getByRole('link', { name: 'Tableau' }).click();
      await expect(page).toHaveURL(/vue=tableau/);
      expect(parametres(page)).toMatchObject({ q: 'o', ville: 'Cotonou', tri: 'anciennete' });
    }

    await page.goto(`${CHEMIN}?tri=anciennete`);
    await page.locator('.c-pagination__liste a[href$="page=2"]:visible').first().click();
    await expect(page).toHaveURL(/page=2/);
    expect(parametres(page)).toEqual({ tri: 'anciennete', page: '2' });
  });
});

test('le tri par tournois joués, dans les deux sens, à toute largeur', async ({ page, request }) => {
  const [depart, plus, moins] = [
    await lire(request),
    await lire(request, '?tri=tournois&sens=desc'),
    await lire(request, '?tri=tournois'),
  ];
  expect(attendus(plus)).not.toEqual(attendus(depart));
  expect(attendus(moins)).not.toEqual(attendus(plus));

  await page.goto(CHEMIN);
  // Un clic pendant que React reprend la page se perd
  await attendreHydratation(page.locator('main'));
  await ouvrirTri(page);
  await page.getByRole('link', { name: 'Le plus de tournois' }).click();
  await expect(page).toHaveURL(/tri=tournois&sens=desc/);
  await expect(noms(page)).toHaveText(attendus(plus));

  await ouvrirTri(page);
  await page.getByRole('link', { name: 'Le moins de tournois' }).click();
  await expect(page).toHaveURL(/tri=tournois&sens=asc/);
  await expect(noms(page)).toHaveText(attendus(moins));
});

test('le tableau trié par tournois tient dans la largeur', async ({ page }, info) => {
  test.skip(largeur(page) < 768, 'Le tableau n’existe qu’à partir de 768 px');
  for (const [prefixe, titre] of [
    ['', 'Tournois'],
    ['/en', 'Tournaments'],
  ] as const) {
    await page.goto(`${prefixe}${CHEMIN}?tri=tournois&sens=desc&vue=tableau`);
    const cadre = page.getByRole('region').filter({ has: page.locator('table') });

    await expect(cadre.getByRole('columnheader', { name: titre })).toHaveAttribute('aria-sort', 'descending');
    expect(await cadre.evaluate((e) => e.scrollWidth - e.clientWidth), prefixe).toBe(0);
    expect(await debordement(page), prefixe).toBe(0);
    await page.screenshot({
      path: `resultats/captures/teams-tournois-${prefixe ? 'en' : 'fr'}-${info.project.name}.png`,
      fullPage: true,
      style: 'nextjs-portal { display: none }',
    });
  }
});

test.describe('tri par tournois sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('le lien de tri change la liste', async ({ page, request }) => {
    test.skip(largeur(page) < 768, 'Sous 768 px, le tri est une feuille qui demande JavaScript');
    const plus = await lire(request, '?tri=tournois&sens=desc');
    await page.goto(CHEMIN);
    await page.getByRole('link', { name: 'Le plus de tournois' }).click();

    await expect(noms(page)).toHaveText(attendus(plus));
  });
});

test('les en-têtes du tableau ne se coupent pas au milieu d’un mot', async ({ page }) => {
  test.skip(largeur(page) < 768, 'Le tableau n’existe qu’à partir de 768 px');
  for (const prefixe of ['', '/en']) {
    await page.goto(`${prefixe}${CHEMIN}?tri=tournois&sens=desc&vue=tableau`);
    const coupes = await page.locator('.c-team-directory__tableau thead th').evaluateAll((entetes) =>
      entetes.flatMap((entete) => {
        const noeuds = document.createTreeWalker(entete, NodeFilter.SHOW_TEXT);
        const mots: string[] = [];
        for (let noeud = noeuds.nextNode(); noeud; noeud = noeuds.nextNode()) {
          for (const trouve of noeud.textContent!.matchAll(/\S+/g)) {
            const portee = document.createRange();
            portee.setStart(noeud, trouve.index);
            portee.setEnd(noeud, trouve.index + trouve[0].length);
            if (portee.getClientRects().length > 1) mots.push(trouve[0]);
          }
        }
        return mots;
      }),
    );

    expect(coupes, prefixe).toEqual([]);
  }
});

test.describe('« Appliquer » sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('ne recouvre aucun choix de tri', async ({ page }) => {
    test.skip(largeur(page) < 1024, 'Sous 1024 px, les listes sont dans le volet');
    for (const [prefixe, appliquer] of [
      ['', 'Appliquer'],
      ['/en', 'Apply'],
    ] as const) {
      await page.goto(`${prefixe}${CHEMIN}`);
      const bouton = (await page.getByRole('button', { name: appliquer }).boundingBox())!;
      const liens = await page
        .locator('.c-directory-filters__lien')
        .evaluateAll((elements) => elements.map((e) => e.getBoundingClientRect().toJSON() as DOMRect));

      expect(liens.length).toBe(6);
      const recouverts = liens.filter(
        (l) =>
          bouton.x < l.right &&
          bouton.x + bouton.width > l.left &&
          bouton.y < l.bottom &&
          bouton.y + bouton.height > l.top,
      );
      expect(recouverts, prefixe).toEqual([]);
    }
  });
});
