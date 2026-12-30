// Page d'une team, avec les données de « make e2e-fixtures » (apps/api/apps/teams/demo.py).
import { type APIRequestContext, expect, type Page, test } from '@playwright/test';
import { verifierAccessibilite } from '../outils/accessibilite';
import { attendreHydratation } from '../outils/hydratation';
import { zonesTropPetites } from '../outils/zone-tactile';

type Fiche = {
  slug: string;
  nom: string;
  membres: number;
  non_affiches: number;
  effectif: { joueur: { nom: string | null } }[];
  passages: { joueur: { nom: string | null } }[];
  absents_historique: number;
  tournois: { nombre: number; derniers: { slug: string }[] };
};

// Constantes de démonstration (apps/api/apps/joueurs/demo.py)
const C1 = 'Rodrigue Ahouansou';
const C3 = "Marie-Bénédicte Oluwaféyisayo Houéfa Hounkpatin-Tossavi N'Tcha-Kpodjinou";
const NOMS_121 = [`${'W'.repeat(60)} ${'W'.repeat(60)}`, 'Wawa-'.repeat(24)];

const lireFiche = async (request: APIRequestContext, slug: string): Promise<Fiche> =>
  (await request.get(`/api/v1/teams/${slug}`)).json();

const debordement = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const titresDesBlocs = (page: Page) => page.locator('.p-team__blocs h2');
const attendus = ({ membres, passages, absents_historique, tournois }: Fiche, titres: string[]) =>
  titres.filter(
    (_titre, rang) => [membres > 0, passages.length > 0 || absents_historique > 0, tournois.derniers.length > 0][rang],
  );
const BLOCS = {
  fr: ['Effectif actuel', 'Historique des passages', 'Tournois'],
  en: ['Current roster', 'Player history', 'Tournaments'],
};
/** Les noms de la page sont ceux de l'API, dans l'effectif puis dans l'historique. */
async function verifierNoms(page: Page, { effectif, passages }: Fiche): Promise<void> {
  const publies = (lignes: Fiche['passages']) => lignes.flatMap(({ joueur }) => (joueur.nom ? [joueur.nom] : []));
  expect(publies(effectif)).toContain(C1);
  await expect(page.locator('.c-roster__nom')).toHaveText(publies(effectif));
  await expect(page.locator('.c-history-table__nom-joueur')).toHaveText(publies(passages));
  await expect(page.locator('.c-history-table').getByRole('link', { name: 'Kpakpato', exact: true })).toBeVisible();
}

const capturer = (page: Page, nom: string) =>
  page.screenshot({ path: `resultats/captures/${nom}.png`, fullPage: true, style: 'nextjs-portal { display: none }' });

for (const { prefixe, langue, accueil, nombre, actuel } of [
  { prefixe: '', langue: 'fr', accueil: 'Accueil', nombre: '8 membres, dont 1 non affiché', actuel: 'Actuel' },
  { prefixe: '/en', langue: 'en', accueil: 'Home', nombre: '8 members, 1 not shown', actuel: 'Current' },
] as const) {
  test(`${prefixe}/teams/cotonou-titans : effectif et historique, accessible, sans débordement`, async ({
    page,
    request,
  }, info) => {
    const fiche = await lireFiche(request, 'cotonou-titans');
    const reponse = await page.goto(`${prefixe}/teams/cotonou-titans`);

    expect(reponse?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', langue);
    await expect(page.locator('h1')).toHaveText(['Cotonou Titans']);
    await expect(page.locator('.c-breadcrumb__etape')).toContainText([accueil, 'Teams', 'Cotonou Titans']);
    await expect(titresDesBlocs(page)).toHaveText(BLOCS[langue]);
    await expect(page.locator('.c-roster__nombre')).toHaveText(nombre);
    await expect(page.locator('.c-roster__carte')).toHaveCount(fiche.effectif.length);
    // Le manager et le capitaine sont dits
    await expect(page.locator('.c-roster__role', { hasText: 'Manager' })).toHaveCount(1);
    await expect(page.locator('.c-roster__role', { hasText: langue === 'fr' ? 'capitaine' : 'captain' })).toHaveCount(
      1,
    );
    await expect(page.locator('.c-history-table__ligne')).toHaveCount(fiche.passages.length);
    await expect(page.locator('.c-history-table__actuel').first()).toHaveText(actuel);
    await verifierNoms(page, fiche);
    await verifierAccessibilite(page);
    expect(await debordement(page)).toBe(0);
    await page.evaluate(() => document.fonts.ready);
    const cibles = page.locator(
      '.c-team-header__actions .c-share-panel__declencheur, .c-roster__carte, .c-breadcrumb__lien',
    );
    expect(await zonesTropPetites(await cibles.all())).toEqual([]);
    await page.evaluate(() => window.scrollTo(0, 0));
    await capturer(page, `team-${langue}-${info.project.name}`);
  });
}

test('sans membre, ou parti puis revenu : ni bloc ni titre vide', async ({ page, request }, info) => {
  for (const slug of ['demo-sans-effectif', 'porto-novo-vaillants', 'oueme-kings', 'abomey-royals']) {
    const fiche = await lireFiche(request, slug);
    const reponse = await page.goto(`/teams/${slug}`);

    expect(reponse?.status(), slug).toBe(200);
    await expect(page.locator('h1')).toHaveText(fiche.nom);
    await expect(titresDesBlocs(page)).toHaveText(attendus(fiche, BLOCS.fr));
    await expect(page.locator('.c-roster__carte')).toHaveCount(fiche.effectif.length);
    await expect(page.locator('.c-history-table__ligne')).toHaveCount(fiche.passages.length);
    await expect(page.locator('.p-team__blocs :is(section, div, ul):empty')).toHaveCount(0);
    expect(await debordement(page), slug).toBe(0);
    await capturer(page, `team-${slug}-fr-${info.project.name}`);
  }
});

test('des noms de 80 caractères, avec et sans espace, n’élargissent pas la page', async ({ page }, info) => {
  await page.goto('/teams/cotonou-titans');
  await attendreHydratation(page.locator('.c-team-header__actions .c-share-panel__declencheur'));
  const textes = page.locator(
    [
      '.c-team-header__titre',
      '.c-team-header__infos li',
      '.c-roster__pseudo',
      '.c-roster__nom',
      '.c-history-table__nom-joueur',
      '.c-roster__role',
      '.c-history-table__nom a',
      '.c-history-table__role',
    ].join(', '),
  );

  for (const [nom, long] of [
    ['colle', 'W'.repeat(80)],
    ['espaces', 'Wawa '.repeat(16)],
  ]) {
    await textes.evaluateAll((elements, texte) => elements.forEach((e) => (e.textContent = texte!)), long);

    expect(await debordement(page), nom).toBe(0);
    await capturer(page, `team-long-${nom}-${info.project.name}`);
  }
  for (const long of NOMS_121) {
    await page
      .locator('.c-roster__nom, .c-history-table__nom-joueur')
      .evaluateAll((elements, texte) => elements.forEach((e) => (e.textContent = texte)), long);

    expect(await debordement(page), long.slice(0, 5)).toBe(0);
  }
});

// Aucune team de démonstration n'a de club au nom long : il est posé dans le lien de la page
test('le club mène à sa fiche ; un nom très long, avec et sans espace, reste dans la page et touchable', async ({
  page,
  request,
}, info) => {
  for (const prefixe of ['', '/en']) {
    await page.goto(`${prefixe}/teams/cotonou-titans`);
    await page.evaluate(() => document.fonts.ready);
    const club = page.locator('.c-team-header__club');
    await expect(club).toHaveText('Cotonou Esports Club');
    await expect(club).toHaveAttribute('href', `${prefixe}/associations/cotonou-esports-club`);
    expect((await request.get((await club.getAttribute('href'))!, { maxRedirects: 0 })).status()).toBe(200);
    expect(await zonesTropPetites([club])).toEqual([]);

    for (const [nom, long] of [
      ['colle', 'W'.repeat(120)],
      ['espaces', 'Wawa '.repeat(24).trim()],
    ]) {
      await club.evaluate((element, texte) => (element.textContent = texte!), long);

      expect(await debordement(page), `${prefixe} ${nom}`).toBe(0);
      const boite = (await club.boundingBox())!;
      expect(boite.x + boite.width, `${prefixe} ${nom}`).toBeLessThanOrEqual(page.viewportSize()!.width);
      expect(await zonesTropPetites([club]), `${prefixe} ${nom}`).toEqual([]);
      await capturer(page, `team-club-long-${nom}${prefixe ? '-en' : ''}-${info.project.name}`);
    }
  }
});

for (const prefixe of ['', '/en']) {
  test(`${prefixe}/teams/akpakpa-fight-club : un nom composé très long ne fait rien déborder`, async ({
    page,
  }, info) => {
    await page.goto(`${prefixe}/teams/akpakpa-fight-club`);

    await expect(page.locator('.c-roster__nom', { hasText: C3 })).toBeVisible();
    expect(await debordement(page)).toBe(0);
    await page.evaluate(() => document.fonts.ready);
    await capturer(page, `team-nom-long${prefixe ? '-en' : ''}-${info.project.name}`);
  });
}

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('le lien court mène à la page, lisible en entier', async ({ page, request }) => {
    const fiche = await lireFiche(request, 'cotonou-titans');
    await page.goto('/e/ctn');

    await expect(page).toHaveURL(/\/teams\/cotonou-titans$/);
    await expect(page.locator('h1')).toHaveText('Cotonou Titans');
    await expect(titresDesBlocs(page)).toHaveText(BLOCS.fr);
    await expect(page.locator('.c-roster__carte')).toHaveCount(fiche.effectif.length);
    await expect(page.locator('.c-history-table__ligne')).toHaveCount(fiche.passages.length);
    await verifierNoms(page, fiche);
    await page.locator('.c-team-header__actions .c-share-panel__declencheur').click();
    await expect(page).toHaveURL(/\/qr\/e\/ctn$/);
  });
});

/** Le premier de l'annuaire trié par tournois joués, dans le sens demandé. */
const premier = async (request: APIRequestContext, sens: 'asc' | 'desc'): Promise<{ slug: string; tournois: number }> =>
  (await (await request.get(`/api/v1/teams?tri=tournois&sens=${sens}`)).json()).teams[0];

for (const { prefixe, langue, titre, voirTout } of [
  { prefixe: '', langue: 'fr', titre: 'Tournois', voirTout: 'Voir tout' },
  { prefixe: '/en', langue: 'en', titre: 'Tournaments', voirTout: 'View all' },
] as const) {
  test(`${prefixe}/teams : le bloc « ${titre} » du plus actif, dix lignes au plus, sans lien mort`, async ({
    page,
    request,
  }, info) => {
    const { slug } = await premier(request, 'desc');
    const fiche = await (await request.get(`/api/v1/teams/${slug}?langue=${langue}`)).json();
    expect(fiche.tournois.nombre).toBeGreaterThan(0);
    await page.goto(`${prefixe}/teams/${slug}`);

    const bloc = page.locator('.p-team__tournois');
    await expect(bloc.getByRole('heading', { level: 2 })).toHaveText(titre);
    await expect(bloc.locator('.c-played-tournaments > li')).toHaveCount(Math.min(fiche.tournois.nombre, 10));
    await expect(page.locator('.c-team-header__infos li').filter({ hasText: /tournoi|tournament/ })).toContainText(
      String(fiche.tournois.nombre),
    );
    const fiches = await bloc
      .locator('a.c-played-tournaments__nom')
      .evaluateAll((liens) => liens.map((a) => a.getAttribute('href')!));
    expect(fiches).toEqual(fiche.tournois.derniers.map((t: { slug: string }) => `${prefixe}/tournois/${t.slug}`));
    for (const href of fiches) expect((await request.get(href, { maxRedirects: 0 })).status(), href).toBe(200);
    const lien = bloc.locator('.p-team__voir-tout');
    await expect(lien).toHaveText(voirTout);
    await expect(lien).toHaveAttribute('href', `${prefixe}/teams/${slug}/tournois`);
    expect(await zonesTropPetites([lien])).toEqual([]);
    expect(await debordement(page)).toBe(0);
    await capturer(page, `team-tournois-bloc-${langue}-${info.project.name}`);
  });
}

test('sans tournoi joué : ni bloc ni mention dans l’en-tête', async ({ page, request }) => {
  const { slug, tournois } = await premier(request, 'asc');
  expect(tournois).toBe(0);
  await page.goto(`/teams/${slug}`);

  await expect(page.locator('h1')).toBeVisible();
  await expect(page.locator('.c-team-header')).toBeVisible();
  await expect(page.locator('.p-team__tournois')).toHaveCount(0);
  await expect(page.locator('.c-team-header__infos li').filter({ hasText: /tournoi/ })).toHaveCount(0);
});

for (const { prefixe, langue, aucun } of [
  { prefixe: '', langue: 'fr', aucun: 'Aucun tournoi à afficher' },
  { prefixe: '/en', langue: 'en', aucun: 'No tournament to show' },
] as const) {
  test(`${prefixe}/teams : la page des tournois d’une team qui n’en a joué aucun`, async ({ page, request }, info) => {
    const { slug, tournois } = await premier(request, 'asc');
    expect(tournois).toBe(0);
    const { nom } = await lireFiche(request, slug);
    const reponse = await page.goto(`${prefixe}/teams/${slug}/tournois`);

    expect(reponse?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', langue);
    await expect(page.locator('h1')).toContainText(nom);
    await expect(page.getByRole('main').getByText(aucun, { exact: true })).toBeVisible();
    await expect(page.locator('.c-played-tournaments, .c-pagination')).toHaveCount(0);
    await verifierAccessibilite(page);
    expect(await debordement(page)).toBe(0);
    await page.evaluate(() => document.fonts.ready);
    await capturer(page, `team-sans-tournoi-${langue}-${info.project.name}`);
  });
}

for (const { prefixe, langue, titre } of [
  { prefixe: '', langue: 'fr', titre: 'Tournois de Cotonou Titans' },
  { prefixe: '/en', langue: 'en', titre: 'Cotonou Titans’s tournaments' },
] as const) {
  test(`${prefixe}/teams/cotonou-titans/tournois : la liste, accessible, sans débordement`, async ({
    page,
    request,
  }, info) => {
    const joues = await (await request.get(`/api/v1/teams/cotonou-titans/tournois?langue=${langue}`)).json();
    expect(joues.total).toBeGreaterThan(0);
    const reponse = await page.goto(`${prefixe}/teams/cotonou-titans/tournois`);

    expect(reponse?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', langue);
    await expect(page.locator('h1')).toHaveText([titre]);
    await expect(page.locator('.c-played-tournaments > li')).toHaveCount(joues.tournois.length);
    await verifierAccessibilite(page);
    expect(await debordement(page)).toBe(0);
    expect(await zonesTropPetites(await page.locator('.c-breadcrumb__lien').all())).toEqual([]);
    await page.evaluate(() => document.fonts.ready);
    await capturer(page, `team-tournois-page-${langue}-${info.project.name}`);
  });

  test(`${prefixe} : « Voir tout » mène à la page des tournois, et ?page=999 montre la dernière`, async ({
    page,
    request,
  }) => {
    await page.goto(`${prefixe}/teams/cotonou-titans`);
    // Au clavier : atteint par Tab, anneau de focus visible, Entrée l’ouvre
    const voirTout = page.locator('.p-team__voir-tout');
    const atteint = () => voirTout.evaluate((lien) => lien === document.activeElement);
    for (let rang = 0; rang < 80 && !(await atteint()); rang += 1) await page.keyboard.press('Tab');
    await expect(voirTout).toBeFocused();
    await expect(voirTout).toBeInViewport();
    expect(await voirTout.evaluate((lien) => getComputedStyle(lien).outlineStyle)).not.toBe('none');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(new RegExp(`${prefixe}/teams/cotonou-titans/tournois$`));
    await expect(page.locator('h1')).toHaveText(titre);

    const reponse = await page.goto(`${prefixe}/teams/cotonou-titans/tournois?page=999`);
    expect(reponse?.status()).toBe(200);
    await expect(page.locator('.c-played-tournaments > li').first()).toBeVisible();
    const { total } = await (await request.get(`/api/v1/teams/cotonou-titans/tournois`)).json();
    await expect(page.locator('.c-pagination__resume')).toHaveText(new RegExp(`^1–${total}\\s\\S+\\s${total}\\s`));
  });
}

test.describe('tournois sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('tout se lit', async ({ page }) => {
    await page.goto('/teams/cotonou-titans/tournois');

    await expect(page.locator('h1')).toHaveText('Tournois de Cotonou Titans');
    await expect(page.locator('.c-played-tournaments > li').first()).toBeVisible();
    await expect(page.locator('.c-pagination__resume')).toBeVisible();
  });
});

test('un profil inconnu : 404 sur la page des tournois', async ({ request }) => {
  for (const prefixe of ['', '/en']) {
    expect((await request.get(`${prefixe}/teams/inconnu/tournois`)).status(), prefixe).toBe(404);
  }
});
