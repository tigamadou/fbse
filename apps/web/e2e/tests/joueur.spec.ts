// Profil d'un joueur et protection des joueurs, avec les données de « make e2e-fixtures »
// (apps/api/apps/joueurs/demo.py et teams/demo.py).
import { type APIRequestContext, expect, type Locator, type Page, test } from '@playwright/test';
import { verifierAccessibilite } from '../outils/accessibilite';
import { attendreHydratation } from '../outils/hydratation';
import { zonesTropPetites } from '../outils/zone-tactile';

type Fiche = {
  slug: string;
  pseudo: string;
  teams: { slug: string; nom: string }[];
  gamertags: unknown[];
  passages: { team: { slug: string }; sortie: string | null }[];
  tournois: { nombre: number; derniers: { slug: string }[] };
};

// Constantes de démonstration (apps/api/apps/joueurs/demo.py)
const C1 = 'Rodrigue Ahouansou';
const C3 = "Marie-Bénédicte Oluwaféyisayo Houéfa Hounkpatin-Tossavi N'Tcha-Kpodjinou";
const NOMS_121 = [`${'W'.repeat(60)} ${'W'.repeat(60)}`, 'Wawa-'.repeat(24)];

/**
 * Les joueurs de démonstration jamais montrés, et la team où chacun est membre. L'adresse est celle que l'API tire du
 * pseudo : le souligné est gardé.
 */
const NON_AFFICHABLES = [
  // Mineur, de la sélection Jeunes
  { slug: 'dossou_fc', pseudo: 'Dossou_FC', team: 'cotonou-titans' },
  // Mineure
  { slug: 'lys', pseudo: 'Lys', team: 'girls-level-up' },
  // Masqué
  { slug: 'masque_demo', pseudo: 'Masque_Demo', nom: 'Vodounon', team: 'oueme-kings' },
  // D'âge inconnu pour la démonstration : mineur par précaution
  { slug: 'sans_age', pseudo: 'Sans_Age', team: 'abomey-royals' },
];

const lireFiche = async (request: APIRequestContext, slug: string): Promise<Fiche> =>
  (await request.get(`/api/v1/joueurs/${slug}`)).json();

/** Tous les joueurs affichables, page après page. */
async function tous(request: APIRequestContext): Promise<{ slug: string; pseudo: string }[]> {
  const joueurs: { slug: string; pseudo: string }[] = [];
  for (let page = 1; ; page += 1) {
    const annuaire = await (await request.get(`/api/v1/joueurs?page=${page}`)).json();
    joueurs.push(...annuaire.joueurs);
    if (joueurs.length >= annuaire.total) return joueurs;
  }
}

const debordement = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const titresDesBlocs = (page: Page) => page.locator('.p-joueur__blocs h2');
const attendus = ({ passages, gamertags, tournois }: Fiche, titres: string[]) =>
  titres.filter(
    (_titre, rang) => [passages.length > 0, tournois.derniers.length > 0, gamertags.length > 0, true][rang],
  );
const BLOCS = {
  fr: ['Teams', 'Tournois en individuel', 'Gamertags', 'Partager ce profil'],
  en: ['Teams', 'Solo tournaments', 'Gamertags', 'Share this profile'],
};
const capturer = (page: Page, nom: string) =>
  page.screenshot({ path: `resultats/captures/${nom}.png`, fullPage: true, style: 'nextjs-portal { display: none }' });

for (const { prefixe, langue, accueil, annuaire, actuel } of [
  { prefixe: '', langue: 'fr', accueil: 'Accueil', annuaire: 'Joueurs', actuel: 'Actuel' },
  { prefixe: '/en', langue: 'en', accueil: 'Home', annuaire: 'Players', actuel: 'Current' },
] as const) {
  test(`${prefixe}/joueurs/kpakpato : tous les blocs, accessible, sans débordement`, async ({
    page,
    request,
  }, info) => {
    const fiche = await lireFiche(request, 'kpakpato');
    const reponse = await page.goto(`${prefixe}/joueurs/kpakpato`);

    expect(reponse?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', langue);
    await expect(page.locator('h1')).toHaveText(['Kpakpato']);
    await expect(page.locator('.c-breadcrumb__etape')).toContainText([accueil, annuaire, 'Kpakpato']);
    await expect(titresDesBlocs(page)).toHaveText(attendus(fiche, BLOCS[langue]));
    await expect(page.locator('.c-history-table__ligne')).toHaveCount(fiche.passages.length);
    await expect(page.locator('.c-history-table__actuel').first()).toHaveText(actuel);
    await verifierAccessibilite(page);
    expect(await debordement(page)).toBe(0);
    await page.evaluate(() => document.fonts.ready);
    const cibles = page.locator(
      '.c-profile-header__actions .c-share-panel__declencheur, a.c-profile-header__team, .c-share-card a, .c-breadcrumb__lien, .p-joueur__voir-tout, a.c-played-tournaments__lien',
    );
    expect(await zonesTropPetites(await cibles.all())).toEqual([]);
    await page.evaluate(() => window.scrollTo(0, 0));
    await capturer(page, `joueur-${langue}-${info.project.name}`);
  });
}

test('deux teams, parti puis revenu, ou sans passage : ni bloc ni titre vide', async ({ page, request }, info) => {
  // Une fiche lue par joueur affichable
  test.slow();
  const fiches: Fiche[] = [];
  for (const { slug } of await tous(request)) fiches.push(await lireFiche(request, slug));
  const cas = {
    'deux-teams': fiches.find(({ teams }) => teams.length === 2),
    revenu: fiches.find(({ passages }) =>
      passages.some((p, rang) => passages.some((q, autre) => autre !== rang && q.team.slug === p.team.slug)),
    ),
    'sans-passage': fiches.find(({ passages }) => passages.length === 0),
  };

  for (const [nom, fiche] of Object.entries(cas)) {
    expect(fiche, nom).toBeDefined();
    const reponse = await page.goto(`/joueurs/${fiche!.slug}`);

    expect(reponse?.status(), nom).toBe(200);
    await expect(titresDesBlocs(page)).toHaveText(attendus(fiche!, BLOCS.fr));
    await expect(page.locator('.c-history-table__ligne')).toHaveCount(fiche!.passages.length);
    await expect(page.locator('.p-joueur__blocs :is(section, div):empty')).toHaveCount(0);
    expect(await debordement(page), nom).toBe(0);
    await capturer(page, `joueur-${nom}-fr-${info.project.name}`);
  }
});

test('des noms de 80 caractères, avec et sans espace, n’élargissent pas la page', async ({ page }, info) => {
  await page.goto('/joueurs/kpakpato');
  await attendreHydratation(page.locator('.c-profile-header__actions .c-share-panel__declencheur'));
  const textes = page.locator(
    [
      '.c-profile-header__pseudo',
      '.c-profile-header__nom',
      '.c-profile-header__departement',
      '.c-profile-header__team > span:last-child',
      '.c-profile-header__jeux li',
      '.c-history-table__nom a',
      '.c-history-table__role',
      '.c-gamertags dt',
      '.c-gamertags dd',
    ].join(', '),
  );

  for (const [nom, long] of [
    ['colle', 'W'.repeat(80)],
    ['espaces', 'Wawa '.repeat(16)],
  ]) {
    await textes.evaluateAll((elements, texte) => elements.forEach((e) => (e.textContent = texte!)), long);

    expect(await debordement(page), nom).toBe(0);
    await capturer(page, `joueur-long-${nom}-${info.project.name}`);
  }
  for (const long of NOMS_121) {
    await page.locator('.c-profile-header__nom').evaluate((e, texte) => (e.textContent = texte), long);

    expect(await debordement(page), long.slice(0, 5)).toBe(0);
  }
});

test('un bloc absent ne laisse aucune colonne vide', async ({ page }) => {
  for (const [retire, reste] of [
    ['.p-joueur__principal', '.p-joueur__cote'],
    ['.p-joueur__cote', '.p-joueur__principal'],
  ]) {
    await page.goto('/joueurs/kpakpato');
    await attendreHydratation(page.locator('.c-profile-header__actions .c-share-panel__declencheur'));
    await page.locator(retire!).evaluate((element) => element.remove());

    const [blocs, bloc] = [
      (await page.locator('.p-joueur__blocs').boundingBox())!,
      (await page.locator(reste!).boundingBox())!,
    ];
    const marge = await page
      .locator('.p-joueur__blocs')
      .evaluate((e) => parseFloat(getComputedStyle(e).paddingLeft) * 2);
    expect(bloc.width, reste).toBeCloseTo(blocs.width - marge, 0);
  }
});

for (const { slug, pseudo, nom, team } of NON_AFFICHABLES) {
  test(`${slug} n’est montré nulle part`, async ({ page, request }) => {
    // La liste entière des joueurs, page après page
    test.slow();
    // Ses adresses : celles d'un joueur inconnu, jamais « supprimé »
    // Un code de lien n’admet pas le souligné et le vrai code est tiré au sort : seul « lys » a des adresses courtes à
    // essayer. La protection avec le vrai code est prouvée par apps/api/apps/joueurs/tests/test_liens.py.
    const courtes = slug === 'lys' ? [`/j/${slug}`, `/qr/j/${slug}`, `/qr/j/${slug}.png`, `/qr/j/${slug}.svg`] : [];
    for (const adresse of [
      `/joueurs/${slug}`,
      `/en/joueurs/${slug}`,
      ...courtes,
      `/api/v1/joueurs/${slug}`,
      `/api/v1/etats/joueurs/${slug}`,
    ]) {
      expect((await request.get(adresse)).status(), adresse).toBe(404);
    }
    const lireEntete = async (adresse: string) => {
      const reponse = await page.goto(adresse);
      return [reponse?.status(), await page.title(), await page.locator('h1').textContent()];
    };
    expect(await lireEntete(`/joueurs/${slug}`)).toEqual(await lireEntete('/joueurs/inconnu'));

    expect((await tous(request)).map((joueur) => joueur.pseudo)).not.toContain(pseudo);
    await page.goto(`/joueurs?q=${pseudo}`);
    await expect(page.locator('.c-empty-state__titre')).toContainText('Aucun joueur trouvé');

    // Le corps entier, données de React comprises : ni pseudo, ni adresse, ni nom (les mineurs n'en ont pas)
    const cherches = [pseudo, slug, ...(nom ? [nom] : [])].join('|');
    const trace = new RegExp(`(?<![\\p{L}\\p{N}_])(${cherches})(?![\\p{L}\\p{N}_])`, 'iu');
    const equipes: { slug: string }[] = (await (await request.get('/api/v1/teams?page=1')).json()).teams.concat(
      (await (await request.get('/api/v1/teams?page=2')).json()).teams,
    );
    expect(equipes.map((equipe) => equipe.slug)).toContain(team);
    for (const adresse of ['/teams/cotonou-titans', `/teams/${team}`, `/en/teams/${team}`, '/jeux/tekken-8']) {
      const reponse = await request.get(adresse);

      expect(reponse.status(), adresse).toBe(200);
      expect(await reponse.text(), adresse).not.toMatch(trace);
    }
    for (const adresse of [
      '/teams',
      '/teams?page=2',
      '/joueurs',
      '/joueurs?page=2',
      '/en/joueurs',
      '/en/joueurs?page=2',
    ]) {
      expect(await (await request.get(adresse)).text(), adresse).not.toMatch(trace);
    }
  });
}

/** Ordonnée de la ligne de base : le haut d'un témoin en ligne, de taille nulle, posé en fin d'élément. */
const ligneDeBase = (cible: Locator) =>
  cible.evaluate((element) => {
    const temoin = document.createElement('span');
    temoin.style.display = 'inline-block';
    element.append(temoin);
    const { top } = temoin.getBoundingClientRect();
    temoin.remove();
    return top;
  });

for (const prefixe of ['', '/en']) {
  test(`${prefixe}/joueurs/kpakpato : le nom accompagne le pseudo et la description`, async ({ page }) => {
    await page.goto(`${prefixe}/joueurs/kpakpato`);
    await attendreHydratation(page.locator('.c-profile-header__actions .c-share-panel__declencheur'));
    const pseudo = page.locator('h1');
    const nom = page.locator('.c-profile-header__nom');
    await expect(pseudo).toHaveText(['Kpakpato']);
    await expect(nom).toHaveText(C1);
    const [titre, place] = [(await pseudo.boundingBox())!, (await nom.boundingBox())!];

    if (page.viewportSize()!.width >= 768) {
      expect(Math.abs((await ligneDeBase(pseudo)) - (await ligneDeBase(nom)))).toBeLessThanOrEqual(1);
      expect(place.x).toBeGreaterThanOrEqual(titre.x + titre.width);
    } else {
      const departement = page.locator('.c-profile-header__departement');
      expect(place.y).toBeGreaterThanOrEqual(titre.y + titre.height - 1);
      expect(Math.abs((await ligneDeBase(nom)) - (await ligneDeBase(departement)))).toBeLessThanOrEqual(1);
    }
    for (const meta of ['meta[name="description"]', 'meta[property="og:description"]']) {
      await expect(page.locator(meta)).toHaveAttribute('content', new RegExp(`Kpakpato \\(${C1}\\)`));
    }
  });
}

test('le titre de l’onglet, le fil et le partage gardent le seul pseudo', async ({ page, request }) => {
  await page.goto('/joueurs/kpakpato');
  // Témoin : la page porte bien le nom
  await expect(page.locator('.c-profile-header__nom')).toHaveText(C1);

  expect(await page.title()).not.toContain('Ahouansou');
  for (const selecteur of ['.c-breadcrumb', '.c-share-card', '.c-profile-header__actions dialog']) {
    await expect(page.locator(selecteur), selecteur).toHaveCount(1);
    await expect(page.locator(selecteur), selecteur).not.toContainText('Ahouansou');
  }
  const pleinEcran = await request.get('/qr/j/kpakpato');
  expect(pleinEcran.status()).toBe(200);
  expect(await pleinEcran.text()).not.toContain('Ahouansou');
});

test('un joueur sans nom : aucun élément, et la description sans parenthèses', async ({ page }) => {
  await page.goto('/joueurs/mawuena');

  await expect(page.locator('h1')).toHaveText('Mawuena');
  await expect(page.locator('.c-profile-header__nom')).toHaveCount(0);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    'content',
    'Profil de Mawuena à la Fédération Béninoise des Sports Électroniques.',
  );
});

for (const prefixe of ['', '/en']) {
  test(`${prefixe}/joueurs/ayaba : un nom composé très long passe à la ligne`, async ({ page }, info) => {
    await page.goto(`${prefixe}/joueurs/ayaba`);

    await expect(page.locator('.c-profile-header__nom')).toHaveText(C3);
    expect(await debordement(page)).toBe(0);
    await page.evaluate(() => document.fonts.ready);
    await capturer(page, `joueur-nom-long${prefixe ? '-en' : ''}-${info.project.name}`);
  });
}

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('le lien court mène au profil, lisible en entier', async ({ page, request }) => {
    const fiche = await lireFiche(request, 'kpakpato');
    await page.goto('/j/kpakpato');

    await expect(page).toHaveURL(/\/joueurs\/kpakpato$/);
    await expect(page.locator('h1')).toHaveText('Kpakpato');
    await expect(page.locator('.c-profile-header__nom')).toHaveText(C1);
    await expect(page.locator('.c-profile-header__nom')).toBeVisible();
    await expect(titresDesBlocs(page)).toHaveText(attendus(fiche, BLOCS.fr));
    await expect(page.locator('.c-history-table__ligne')).toHaveCount(fiche.passages.length);
    await expect(page.locator('.c-share-card .c-qr')).toBeVisible();
    await page.locator('.c-profile-header__actions .c-share-panel__declencheur').click();
    await expect(page).toHaveURL(/\/qr\/j\/kpakpato$/);
  });
});

/** Le premier de l'annuaire trié par tournois joués, dans le sens demandé. */
const premier = async (request: APIRequestContext, sens: 'asc' | 'desc'): Promise<{ slug: string; tournois: number }> =>
  (await (await request.get(`/api/v1/joueurs?tri=tournois&sens=${sens}`)).json()).joueurs[0];

for (const { prefixe, langue, titre, voirTout } of [
  { prefixe: '', langue: 'fr', titre: 'Tournois en individuel', voirTout: 'Voir tout' },
  { prefixe: '/en', langue: 'en', titre: 'Solo tournaments', voirTout: 'View all' },
] as const) {
  test(`${prefixe}/joueurs : le bloc « ${titre} » du plus actif, dix lignes au plus, sans lien mort`, async ({
    page,
    request,
  }, info) => {
    const { slug } = await premier(request, 'desc');
    const fiche = await (await request.get(`/api/v1/joueurs/${slug}?langue=${langue}`)).json();
    expect(fiche.tournois.nombre).toBeGreaterThan(0);
    await page.goto(`${prefixe}/joueurs/${slug}`);

    const bloc = page.locator('.p-joueur__tournois');
    await expect(bloc.getByRole('heading', { level: 2 })).toHaveText(titre);
    await expect(bloc.locator('.c-played-tournaments > li')).toHaveCount(Math.min(fiche.tournois.nombre, 10));
    await expect(page.locator('.c-profile-header__tournois').filter({ hasText: /tournoi|tournament/ })).toContainText(
      String(fiche.tournois.nombre),
    );
    const fiches = await bloc
      .locator('a.c-played-tournaments__nom')
      .evaluateAll((liens) => liens.map((a) => a.getAttribute('href')!));
    expect(fiches).toEqual(fiche.tournois.derniers.map((t: { slug: string }) => `${prefixe}/tournois/${t.slug}`));
    for (const href of fiches) expect((await request.get(href, { maxRedirects: 0 })).status(), href).toBe(200);
    const lien = bloc.locator('.p-joueur__voir-tout');
    await expect(lien).toHaveText(voirTout);
    await expect(lien).toHaveAttribute('href', `${prefixe}/joueurs/${slug}/tournois`);
    expect(await zonesTropPetites([lien])).toEqual([]);
    expect(await debordement(page)).toBe(0);
    await capturer(page, `joueur-tournois-bloc-${langue}-${info.project.name}`);
  });
}

// Aucun cas « sans tournoi » ici : en démonstration chaque joueur affichable en a joué au moins un. Il est prouvé par
// les tests de la page, et dans le navigateur sur une team (team.spec.ts).

for (const { prefixe, langue, titre } of [
  { prefixe: '', langue: 'fr', titre: 'Tournois en individuel de Kpakpato' },
  { prefixe: '/en', langue: 'en', titre: 'Kpakpato’s solo tournaments' },
] as const) {
  test(`${prefixe}/joueurs/kpakpato/tournois : la liste, accessible, sans débordement`, async ({
    page,
    request,
  }, info) => {
    const joues = await (await request.get(`/api/v1/joueurs/kpakpato/tournois?langue=${langue}`)).json();
    expect(joues.total).toBeGreaterThan(0);
    const reponse = await page.goto(`${prefixe}/joueurs/kpakpato/tournois`);

    expect(reponse?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', langue);
    await expect(page.locator('h1')).toHaveText([titre]);
    await expect(page.locator('.c-played-tournaments > li')).toHaveCount(joues.tournois.length);
    await verifierAccessibilite(page);
    expect(await debordement(page)).toBe(0);
    expect(await zonesTropPetites(await page.locator('.c-breadcrumb__lien').all())).toEqual([]);
    await page.evaluate(() => document.fonts.ready);
    await capturer(page, `joueur-tournois-page-${langue}-${info.project.name}`);
  });

  test(`${prefixe} : « Voir tout » mène à la page des tournois, et ?page=999 montre la dernière`, async ({
    page,
    request,
  }) => {
    await page.goto(`${prefixe}/joueurs/kpakpato`);
    // Au clavier : atteint par Tab, anneau de focus visible, Entrée l’ouvre
    const voirTout = page.locator('.p-joueur__voir-tout');
    const atteint = () => voirTout.evaluate((lien) => lien === document.activeElement);
    for (let rang = 0; rang < 80 && !(await atteint()); rang += 1) await page.keyboard.press('Tab');
    await expect(voirTout).toBeFocused();
    await expect(voirTout).toBeInViewport();
    expect(await voirTout.evaluate((lien) => getComputedStyle(lien).outlineStyle)).not.toBe('none');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(new RegExp(`${prefixe}/joueurs/kpakpato/tournois$`));
    await expect(page.locator('h1')).toHaveText(titre);

    const reponse = await page.goto(`${prefixe}/joueurs/kpakpato/tournois?page=999`);
    expect(reponse?.status()).toBe(200);
    await expect(page.locator('.c-played-tournaments > li').first()).toBeVisible();
    const { total } = await (await request.get(`/api/v1/joueurs/kpakpato/tournois`)).json();
    await expect(page.locator('.c-pagination__resume')).toHaveText(new RegExp(`^1–${total}\\s\\S+\\s${total}\\s`));
  });
}

test.describe('tournois sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('tout se lit', async ({ page }) => {
    await page.goto('/joueurs/kpakpato/tournois');

    await expect(page.locator('h1')).toHaveText('Tournois en individuel de Kpakpato');
    await expect(page.locator('.c-played-tournaments > li').first()).toBeVisible();
    await expect(page.locator('.c-pagination__resume')).toBeVisible();
  });
});

test('un profil inconnu : 404 sur la page des tournois', async ({ request }) => {
  for (const prefixe of ['', '/en']) {
    expect((await request.get(`${prefixe}/joueurs/inconnu/tournois`)).status(), prefixe).toBe(404);
  }
});

for (const { slug, pseudo } of NON_AFFICHABLES) {
  test(`${slug} : la page des tournois répond 404, sans trace du pseudo`, async ({ page, request }) => {
    for (const prefixe of ['', '/en']) {
      const reponse = await request.get(`${prefixe}/joueurs/${slug}/tournois`);

      expect(reponse.status(), prefixe).toBe(404);
      expect(await reponse.text(), prefixe).not.toContain(pseudo);
    }
    await page.goto(`/joueurs/${slug}/tournois`);
    await expect(page.locator('h1')).toBeVisible();
    const titre = await page.title();
    await page.goto('/joueurs/inconnu/tournois');
    expect(await page.title()).toBe(titre);
  });
}
