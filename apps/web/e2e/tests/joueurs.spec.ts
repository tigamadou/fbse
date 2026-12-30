// Annuaire des joueurs, avec les données de « make e2e-fixtures » (apps/api/apps/joueurs/demo.py et teams/demo.py). Les
// attendus sont lus dans l'API : seuls les cas voulus sont nommés.
import { type APIRequestContext, expect, type Page, test } from '@playwright/test';
import { verifierAccessibilite } from '../outils/accessibilite';
import { attendreHydratation } from '../outils/hydratation';
import { zonesTropPetites } from '../outils/zone-tactile';

type Annuaire = {
  base: number;
  total: number;
  page: number;
  joueurs: { slug: string; pseudo: string }[];
  lettres: string[];
  filtres: { jeux: { slug: string; nom: string }[] };
};

// Constantes de démonstration (apps/api/apps/joueurs/demo.py)
const C1 = 'Rodrigue Ahouansou';
const C4 = 'Romaric Houessou';
const NOMS_121 = [`${'W'.repeat(60)} ${'W'.repeat(60)}`, 'Wawa-'.repeat(24)];
const PAR_PAGE = 20;
const CHEMIN = '/joueurs';

const lire = async (request: APIRequestContext, requete = ''): Promise<Annuaire> =>
  (await request.get(`/api/v1/joueurs${requete}`)).json();
const pseudos = ({ joueurs }: Annuaire) => joueurs.map(({ pseudo }) => pseudo);
/** Les noms affichés : ceux des cartes sous 768 px, ceux du tableau ou des cartes au-delà, jamais les deux. */
const noms = (page: Page) =>
  page.locator('.c-player-directory .c-card__lien:visible, .c-player-directory__lien:visible');
/** Les noms de personne affichés, comme « noms » pour les pseudos. */
const nomsPublies = (page: Page) =>
  page.locator('.c-player-directory .c-card__nom:visible, .c-player-directory__nom:visible');
const total = (page: Page) => page.locator('.p-joueurs__total');
const puces = (page: Page) => page.locator('.c-filter-chips__puce');
const parametres = (page: Page) => Object.fromEntries(new URL(page.url()).searchParams);
const debordement = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const largeur = (page: Page) => page.viewportSize()!.width;
const liste = (page: Page, nom: string) => page.locator(`.c-directory-filters__liste[name="${nom}"]`);
const libelleTotal = (n: number) => new RegExp(`^${n}\\sjoueurs? référencés?$`);
const libelleFiltre = (n: number) => new RegExp(`^${n}\\srésultats?$`);

/** Le tri : une feuille à ouvrir sous 768 px, des liens dans la page au-delà. */
async function ouvrirTri(page: Page): Promise<void> {
  if (largeur(page) < 768) await page.getByRole('button', { name: /^(Trier|Sort)/ }).click();
}

for (const { prefixe, langue, titre, accueil } of [
  { prefixe: '', langue: 'fr', titre: 'Joueurs', accueil: 'Accueil' },
  { prefixe: '/en', langue: 'en', titre: 'Players', accueil: 'Home' },
] as const) {
  test(`${prefixe}${CHEMIN} : la première page, accessible, sans débordement`, async ({ page, request }, info) => {
    const annuaire = await lire(request);
    const reponse = await page.goto(`${prefixe}${CHEMIN}`);

    expect(reponse?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', langue);
    await expect(page.locator('h1')).toHaveText(titre);
    await expect(page.locator('.c-breadcrumb__etape')).toContainText([accueil, titre]);
    await expect(total(page)).toContainText(String(annuaire.base));
    expect(annuaire.base).toBeGreaterThan(PAR_PAGE);
    expect(annuaire.joueurs).toHaveLength(PAR_PAGE);
    await expect(noms(page)).toHaveText(pseudos(annuaire));
    await verifierAccessibilite(page);
    expect(await debordement(page)).toBe(0);
    await page.screenshot({
      path: `resultats/captures/joueurs-${langue}-${info.project.name}.png`,
      fullPage: true,
      style: 'nextjs-portal { display: none }',
    });
  });
}

test('la recherche ignore les accents et la casse', async ({ page }) => {
  await page.goto(CHEMIN);
  const champ = page.getByRole('searchbox');
  await attendreHydratation(champ);
  await champ.fill('seNA');
  await champ.press('Enter');

  await expect(page).toHaveURL(/q=seNA/);
  await expect(noms(page)).toHaveText(['Sèna']);
  await expect(total(page)).toHaveText(libelleFiltre(1));
  await expect(puces(page)).toHaveCount(1);
});

for (const [nom, valeur] of [
  ['jeu', 'tekken-8'],
  ['departement', 'littoral'],
  ['team', 'cotonou-titans'],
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
    await expect(noms(page)).toHaveText(pseudos(filtre));
    await expect(puces(page)).toHaveCount(1);
    // Sous 1024 px, le volet resté ouvert couvre la puce
    await page.keyboard.press('Escape');
    await page.locator('.c-filter-chips__lien').first().click();

    await expect(page).toHaveURL(/\/joueurs$/);
    await expect(total(page)).toHaveText(libelleTotal(base.base));
    await expect(puces(page)).toHaveCount(0);
  });
}

test('filtres cumulés : chaque puce retire le sien, « Tout effacer » revient à l’annuaire', async ({
  page,
  request,
}) => {
  const cumul = 'jeu=tekken-8&departement=littoral&lettre=K';
  const attendu = await lire(request, `?${cumul}`);
  expect(pseudos(attendu)).toContain('Kpakpato');
  await page.goto(`${CHEMIN}?${cumul}`);

  await expect(noms(page)).toHaveText(pseudos(attendu));
  await expect(puces(page)).toHaveText([/Tekken 8/, /Littoral/, /Lettre K/]);
  for (const [rang, retire] of ['jeu', 'departement', 'lettre'].entries()) {
    const href = await page.locator('.c-filter-chips__lien').nth(rang).getAttribute('href');
    const restant = new URL(href!, 'http://site').searchParams;
    expect(restant.has(retire)).toBe(false);
    expect([...restant.keys()]).toHaveLength(2);
  }
  await page.locator('.c-filter-chips__tout').click();

  await expect(page).toHaveURL(/\/joueurs$/);
  await expect(puces(page)).toHaveCount(0);
});

test('pagination : la page 2 diffère de la première, et une page hors bornes montre la dernière', async ({
  page,
  request,
}) => {
  const [premiere, deuxieme] = [await lire(request), await lire(request, '?page=2')];
  const derniere = Math.ceil(premiere.total / PAR_PAGE);
  expect(pseudos(deuxieme)).not.toEqual(pseudos(premiere));

  await page.goto(CHEMIN);
  await page.locator('.c-pagination__liste a[href$="page=2"]:visible').first().click();
  await expect(page).toHaveURL(/page=2/);
  await expect(noms(page)).toHaveText(pseudos(deuxieme));

  await page.goto(`${CHEMIN}?page=999`);
  await expect(noms(page)).toHaveText(pseudos(await lire(request, `?page=${derniere}`)));
});

test('le tri par pseudo, dans les deux sens, à toute largeur', async ({ page, request }) => {
  const [croissant, decroissant] = [await lire(request), await lire(request, '?sens=desc')];
  expect(pseudos(decroissant)).not.toEqual(pseudos(croissant));

  await page.goto(CHEMIN);
  await ouvrirTri(page);
  await page.getByRole('link', { name: 'Pseudo, Z à A' }).click();
  await expect(page).toHaveURL(/sens=desc/);
  await expect(noms(page)).toHaveText(pseudos(decroissant));

  await page.goto(`${CHEMIN}?tri=pseudo&sens=desc`);
  await ouvrirTri(page);
  await page.getByRole('link', { name: 'Pseudo, A à Z' }).click();
  await expect(page).toHaveURL(/sens=asc/);
  await expect(noms(page)).toHaveText(pseudos(croissant));
});

test('la bascule Tableau / Cartes, à partir de 768 px', async ({ page }) => {
  await page.goto(CHEMIN);
  const bascule = page.locator('.c-view-switch');
  if (largeur(page) < 768) {
    await expect(bascule).toBeHidden();
    return;
  }
  await expect(page.locator('.c-player-directory__tableau')).toBeVisible();
  await bascule.getByRole('link', { name: 'Cartes' }).click();

  await expect(page).toHaveURL(/vue=cartes/);
  await expect(page.locator('.c-player-directory__tableau')).toHaveCount(0);
  await expect(page.locator('.c-player-directory__liste .c-card').first()).toBeVisible();
  // Les cartes d'une rangée ont la même hauteur
  const hauteurs = await page.locator('.c-player-directory__liste .c-card').evaluateAll((cartes) => {
    const rangees = new Map<number, Set<number>>();
    for (const carte of cartes) {
      const { y, height } = carte.getBoundingClientRect();
      rangees.set(Math.round(y), (rangees.get(Math.round(y)) ?? new Set()).add(Math.round(height)));
    }
    return [...rangees.values()].map((tailles) => tailles.size);
  });
  expect(new Set(hauteurs)).toEqual(new Set([1]));
});

// Aucune colonne coupée au bord du cadre : à partir de 768 px, le tableau se lit sans défiler
test('le tableau tient dans la largeur, et suit les filtres sans second filet', async ({ page }) => {
  test.skip(largeur(page) < 768, 'Le tableau n’existe qu’à partir de 768 px');
  for (const prefixe of ['', '/en']) {
    await page.goto(`${prefixe}${CHEMIN}`);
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
    await expect(bouton).toBeVisible();
    expect(await zonesTropPetites([bouton])).toEqual([]);
  } else {
    await expect(liste(page, 'jeu')).toBeVisible();
    await expect(bouton).toBeHidden();
  }
});

test('l’index : une lettre sans joueur n’est pas un lien ; en colonne dès 1024 px, en rangée dessous', async ({
  page,
  request,
}) => {
  const { lettres } = await lire(request);
  await page.goto(CHEMIN);
  const index = page.locator('.c-alphabet-index');

  await expect(index.locator('a')).toHaveText(lettres);
  await expect(index.locator('.is-disabled')).toHaveCount(27 - lettres.length);
  const [cadre, joueurs] = [(await index.boundingBox())!, (await page.locator('.p-joueurs__liste').boundingBox())!];
  if (largeur(page) >= 1024) {
    expect(cadre.x).toBeGreaterThanOrEqual(joueurs.x + joueurs.width);
    expect(Math.abs(cadre.y - joueurs.y)).toBeLessThanOrEqual(1);
  } else {
    expect(cadre.y + cadre.height).toBeLessThanOrEqual(joueurs.y);
  }
});

for (const [prefixe, message, action] of [
  ['', 'Aucun joueur trouvé pour « zzzz »', 'Tout effacer'],
  ['/en', 'No player found for “zzzz”', 'Clear all'],
] as const) {
  test(`${prefixe}${CHEMIN}?q=zzzz : un message, et un lien qui efface tout`, async ({ page }, info) => {
    await page.goto(`${prefixe}${CHEMIN}?q=zzzz`);

    await expect(page.locator('.c-empty-state__titre')).toHaveText(message);
    await expect(page.locator('.c-player-directory, .c-view-switch, .c-pagination')).toHaveCount(0);
    await verifierAccessibilite(page);
    expect(await debordement(page)).toBe(0);
    await page.screenshot({
      path: `resultats/captures/joueurs-vide${prefixe ? '-en' : '-fr'}-${info.project.name}.png`,
      fullPage: true,
      style: 'nextjs-portal { display: none }',
    });
    await page.locator('.c-empty-state').getByRole('link', { name: action }).click();

    await expect(page).toHaveURL(new RegExp(`${prefixe}/joueurs$`));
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

  for (const requete of ['?q=%25_%27%22%3Cscript%3E', '?q=%00']) {
    expect((await page.goto(`${CHEMIN}${requete}`))?.status(), requete).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
  }
  const inconnues = '?page=abc&jeu=inconnu&departement=..&lettre=zz&sens=x&tri=y&vue=z';
  expect((await page.goto(`${CHEMIN}${inconnues}`))?.status()).toBe(200);
  await expect(total(page)).toHaveText(libelleTotal(base));
  await expect(page.locator('.c-filter-chips')).toHaveCount(0);
  expect(erreurs).toEqual([]);
});

// L'API ne dit pas ce qu'elle ignore : la page suppose qu'une valeur absente de « filtres » ne filtre rien
test('une valeur existante mais non proposée ne filtre rien', async ({ request }) => {
  const { total: tous } = await lire(request);
  // La team sans membre et le jeu désactivé de la démonstration
  for (const requete of ['?team=demo-sans-effectif', '?jeu=duel-des-lagunes']) {
    expect((await lire(request, requete)).total, requete).toBe(tous);
  }
});

test('seuls la recherche et les filtres retirent la page de l’index', async ({ page }) => {
  const robots = page.locator('meta[name="robots"]');
  for (const requete of ['?q=a', '?jeu=tekken-8', '?lettre=K', '?departement=littoral', '?team=cotonou-titans']) {
    await page.goto(`${CHEMIN}${requete}`);
    await expect(robots, requete).toHaveAttribute('content', /noindex/);
  }
  for (const requete of ['', '?page=2', '?sens=desc', '?vue=cartes', '?jeu=inconnu']) {
    await page.goto(`${CHEMIN}${requete}`);
    await expect(page.locator('meta[name="robots"][content*="noindex"]'), requete).toHaveCount(0);
  }
});

test('homonymes : les deux pseudos, dans l’ordre alphabétique, chacun avec le nom', async ({ page }) => {
  await page.goto(`${CHEMIN}?q=${encodeURIComponent(C4)}`);

  await expect(noms(page)).toHaveText(['Akpovi', 'Coffi_FC']);
  await expect(nomsPublies(page)).toHaveText([C4, C4]);
});

test('un joueur sans nom : ni ligne, ni signe à sa place, en tableau comme en cartes', async ({ page }) => {
  for (const vue of ['tableau', 'cartes']) {
    await page.goto(`${CHEMIN}?q=Mawuena&vue=${vue}`);

    await expect(noms(page)).toHaveText(['Mawuena']);
    await expect(page.locator('.c-player-directory__nom, .c-player-directory__qui, .c-card__nom')).toHaveCount(0);
    await expect(page.locator('.c-player-directory__liste .c-card__titre')).toHaveText('Mawuena');
    if (vue === 'tableau') await expect(page.locator('.c-player-directory__identite')).toHaveText('MAMawuena');
  }
});

test('le nom d’un joueur masqué répond comme un nom inconnu', async ({ page, request }) => {
  const reponses = [];
  for (const q of ['Gildas Vodounon', 'Zzzz Inconnu']) {
    const { total: trouves, lettres, joueurs } = await lire(request, `?q=${encodeURIComponent(q)}`);
    reponses.push({ trouves, lettres, joueurs });
    await page.goto(`${CHEMIN}?q=${encodeURIComponent(q)}`);
    // La page répète la saisie : seul l'état vide se compare
    await expect(page.locator('.c-empty-state__titre')).toHaveText(`Aucun joueur trouvé pour « ${q} »`);
    await expect(page.locator('.c-player-directory')).toHaveCount(0);
  }

  expect(reponses[0]).toEqual({ trouves: 0, lettres: [], joueurs: [] });
  expect(reponses[1]).toEqual(reponses[0]);
});

for (const prefixe of ['', '/en']) {
  test(`${prefixe}${CHEMIN} : un nom très long ne fait rien déborder`, async ({ page }, info) => {
    // Deux vues, deux noms de 121 caractères chacune
    test.slow();
    for (const vue of ['tableau', 'cartes']) {
      await page.goto(`${prefixe}${CHEMIN}?q=Ayaba&vue=${vue}`);
      await attendreHydratation(page.getByRole('searchbox'));
      await expect(nomsPublies(page).first()).toBeVisible();
      const cadre = page.getByRole('region').filter({ has: page.locator('table') });
      const verifier = async (cas: string) => {
        expect(await debordement(page), cas).toBe(0);
        if (vue === 'tableau' && largeur(page) >= 768) {
          expect(await cadre.evaluate((e) => e.scrollWidth - e.clientWidth), cas).toBe(0);
        }
      };
      await verifier(vue);
      await page.screenshot({
        path: `resultats/captures/joueurs-nom-long-${vue}${prefixe ? '-en' : ''}-${info.project.name}.png`,
        fullPage: true,
        style: 'nextjs-portal { display: none }',
      });
      for (const long of NOMS_121) {
        await page
          .locator('.c-player-directory__nom, .c-card__nom')
          .evaluateAll((elements, texte) => elements.forEach((e) => (e.textContent = texte)), long);

        await verifier(`${vue} : ${long.slice(0, 5)}`);
      }
    }
  });
}

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('la recherche trouve par le nom', async ({ page, request }) => {
    for (const q of ['ahouansou', 'Rodrigue Ahou', 'kpakpato rodrigue']) {
      const attendu = await lire(request, `?q=${encodeURIComponent(q)}`);
      expect(pseudos(attendu), q).toContain('Kpakpato');
      await page.goto(CHEMIN);
      await page.getByRole('searchbox', { name: 'Pseudo ou nom' }).fill(q);
      await page.getByRole('button', { name: 'Rechercher' }).click();

      await expect(page).toHaveURL(/q=/);
      await expect(noms(page)).toHaveText(pseudos(attendu));
      await expect(nomsPublies(page).filter({ hasText: C1 })).toBeVisible();
    }
  });

  test('en anglais, le champ s’appelle « Nickname or name »', async ({ page }) => {
    await page.goto(`/en${CHEMIN}`);

    await expect(page.getByRole('searchbox', { name: 'Nickname or name' })).toBeVisible();
  });

  test('recherche et filtres par envoi, lettre, tri, vue et pages par leurs liens', async ({ page }) => {
    await page.goto(CHEMIN);
    await page.getByRole('searchbox').fill('a');
    await page.getByRole('button', { name: 'Rechercher' }).click();
    await expect(page).toHaveURL(/q=a/);

    if (largeur(page) < 1024) await page.getByRole('button', { name: 'Filtres', exact: true }).click();
    await liste(page, 'jeu').selectOption('tekken-8');
    await page.getByRole('button', { name: 'Appliquer' }).click();
    await expect(page).toHaveURL(/jeu=tekken-8/);
    expect(parametres(page)).toMatchObject({ q: 'a', jeu: 'tekken-8' });

    await page.locator('.c-alphabet-index a').first().click();
    await expect(page).toHaveURL(/lettre=/);
    expect(parametres(page)).toMatchObject({ q: 'a', jeu: 'tekken-8' });

    await ouvrirTri(page);
    await page.getByRole('link', { name: 'Pseudo, Z à A' }).click();
    await expect(page).toHaveURL(/sens=desc/);
    expect(parametres(page)).toMatchObject({ q: 'a', jeu: 'tekken-8', sens: 'desc' });

    if (largeur(page) >= 768) {
      await page.locator('.c-view-switch').getByRole('link', { name: 'Cartes' }).click();
      await expect(page).toHaveURL(/vue=cartes/);
      expect(parametres(page)).toMatchObject({ q: 'a', jeu: 'tekken-8', sens: 'desc' });
    }

    await page.goto(`${CHEMIN}?sens=desc`);
    await page.locator('.c-pagination__liste a[href$="page=2"]:visible').first().click();
    await expect(page).toHaveURL(/page=2/);
    expect(parametres(page)).toEqual({ sens: 'desc', page: '2' });
  });
});

// Le nom ne se détache pas du pseudo, et un nom très long ne prend pas la place des autres colonnes
test('en tableau, le nom suit le pseudo et ne coupe aucun mot des départements ni leur en-tête', async ({ page }) => {
  test.skip(largeur(page) < 768, 'Le tableau n’existe qu’à partir de 768 px');
  await page.goto(CHEMIN);
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  await expect(nomsPublies(page).first()).toBeVisible();

  const ecarts = await page.locator('.c-player-directory__qui').evaluateAll((blocs) =>
    blocs.map((bloc) => {
      const texte = document.createRange();
      texte.selectNodeContents(bloc.firstElementChild!);
      return bloc.lastElementChild!.getBoundingClientRect().top - texte.getBoundingClientRect().bottom;
    }),
  );
  expect(Math.max(...ecarts)).toBeLessThanOrEqual(4);
  const coupes = await page
    .locator('.c-player-directory__tableau :is(td, thead th):nth-child(2)')
    .evaluateAll((cellules) =>
      cellules
        .filter((cellule) => {
          const texte = document.createRange();
          texte.selectNodeContents(cellule);
          return !/\s|-/.test(cellule.textContent!) && texte.getClientRects().length > 1;
        })
        .map((cellule) => cellule.textContent),
    );
  expect(coupes).toEqual([]);
});

// Le texte du lien est au bas de sa zone de 44 px : l'avatar le suit, au lieu de se centrer sur la zone vide
test('en tableau, le haut de l’avatar est en face du haut du pseudo, sur les seules lignes nommées', async ({
  page,
}) => {
  test.skip(largeur(page) < 768, 'Le tableau n’existe qu’à partir de 768 px');
  await page.goto(CHEMIN);
  await attendreHydratation(page.getByRole('searchbox'));
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  const nommees = page.locator('.c-player-directory__identite:has(.c-player-directory__qui)');
  await expect(nommees.first()).toBeVisible();
  const ecarts = () =>
    nommees.evaluateAll((lignes) =>
      lignes.map((ligne) => {
        const texte = document.createRange();
        texte.selectNodeContents(ligne.querySelector('.c-player-directory__lien')!);
        const avatar = ligne.querySelector('.c-player-directory__avatar')!;
        return Math.abs(avatar.getBoundingClientRect().top - texte.getBoundingClientRect().top);
      }),
    );

  expect(Math.max(...(await ecarts()))).toBeLessThanOrEqual(4);
  // Un nom sur plusieurs lignes ne déplace pas l'avatar
  const nom = nommees.first().locator('.c-player-directory__nom');
  await nom.evaluate((e) => (e.innerHTML = 'Marie-Bénédicte<br>Hounkpatin<br>Kpodjinou'));
  expect(Math.max(...(await ecarts()))).toBeLessThanOrEqual(4);
});

test('en tableau, sans nom, l’avatar reste centré sur le pseudo', async ({ page }) => {
  test.skip(largeur(page) < 768, 'Le tableau n’existe qu’à partir de 768 px');
  await page.goto(`${CHEMIN}?q=Mawuena`);
  const milieu = async (selecteur: string) => {
    const { y, height } = (await page.locator(selecteur).boundingBox())!;
    return y + height / 2;
  };

  expect(await milieu('.c-player-directory__tableau .c-player-directory__avatar')).toBeCloseTo(
    await milieu('.c-player-directory__tableau .c-player-directory__lien'),
    0,
  );
});

test('le tri par tournois joués, dans les deux sens, à toute largeur', async ({ page, request }) => {
  const [depart, plus, moins] = [
    await lire(request),
    await lire(request, '?tri=tournois&sens=desc'),
    await lire(request, '?tri=tournois'),
  ];
  expect(pseudos(plus)).not.toEqual(pseudos(depart));
  expect(pseudos(moins)).not.toEqual(pseudos(plus));

  await page.goto(CHEMIN);
  // Un clic pendant que React reprend la page se perd
  await attendreHydratation(page.locator('main'));
  await ouvrirTri(page);
  await page.getByRole('link', { name: 'Le plus de tournois individuels' }).click();
  await expect(page).toHaveURL(/tri=tournois&sens=desc/);
  expect(await debordement(page)).toBe(0);
  await expect(noms(page)).toHaveText(pseudos(plus));

  await ouvrirTri(page);
  await page.getByRole('link', { name: 'Le moins de tournois individuels' }).click();
  await expect(page).toHaveURL(/tri=tournois&sens=asc/);
  await expect(noms(page)).toHaveText(pseudos(moins));
});

test('le tableau trié par tournois tient dans la largeur', async ({ page }, info) => {
  test.skip(largeur(page) < 768, 'Le tableau n’existe qu’à partir de 768 px');
  for (const [prefixe, titre] of [
    ['', 'Tournois individuels'],
    ['/en', 'Solo tournaments'],
  ] as const) {
    await page.goto(`${prefixe}${CHEMIN}?tri=tournois&sens=desc`);
    const cadre = page.getByRole('region').filter({ has: page.locator('table') });

    await expect(cadre.getByRole('columnheader', { name: titre })).toHaveAttribute('aria-sort', 'descending');
    expect(await cadre.evaluate((e) => e.scrollWidth - e.clientWidth), prefixe).toBe(0);
    expect(await debordement(page), prefixe).toBe(0);
    await page.screenshot({
      path: `resultats/captures/joueurs-tournois-${prefixe ? 'en' : 'fr'}-${info.project.name}.png`,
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
    await page.getByRole('link', { name: 'Le plus de tournois individuels' }).click();

    await expect(noms(page)).toHaveText(pseudos(plus));
  });
});
