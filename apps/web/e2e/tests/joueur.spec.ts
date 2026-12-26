// Profil d'un joueur et protection des joueurs, avec les données de « make e2e-fixtures »
// (apps/api/apps/joueurs/demo.py et teams/demo.py).
import { type APIRequestContext, expect, type Page, test } from '@playwright/test';
import { verifierAccessibilite } from '../outils/accessibilite';
import { attendreHydratation } from '../outils/hydratation';
import { zonesTropPetites } from '../outils/zone-tactile';

type Fiche = {
  slug: string;
  pseudo: string;
  teams: { slug: string; nom: string }[];
  gamertags: unknown[];
  passages: { team: { slug: string }; sortie: string | null }[];
};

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
  { slug: 'masque_demo', pseudo: 'Masque_Demo', team: 'oueme-kings' },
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
const attendus = ({ passages, gamertags }: Fiche, titres: string[]) =>
  titres.filter((_titre, rang) => [passages.length > 0, gamertags.length > 0, true][rang]);
const BLOCS = {
  fr: ['Teams', 'Gamertags', 'Partager ce profil'],
  en: ['Teams', 'Gamertags', 'Share this profile'],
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
      '.c-profile-header__actions .c-share-panel__declencheur, a.c-profile-header__team, .c-share-card a, .c-breadcrumb__lien',
    );
    expect(await zonesTropPetites(await cibles.all())).toEqual([]);
    await page.evaluate(() => window.scrollTo(0, 0));
    await capturer(page, `joueur-${langue}-${info.project.name}`);
  });
}

test('deux teams, parti puis revenu, ou sans passage : ni bloc ni titre vide', async ({ page, request }, info) => {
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
});

test('un bloc absent ne laisse aucune colonne vide', async ({ page }) => {
  for (const [retire, reste] of [
    ['.p-joueur__passages', '.p-joueur__cote'],
    ['.p-joueur__cote', '.p-joueur__passages'],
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

for (const { slug, pseudo, team } of NON_AFFICHABLES) {
  test(`${slug} n’est montré nulle part`, async ({ page, request }) => {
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

    // Le corps entier, données de React comprises : ni pseudo, ni adresse
    const trace = new RegExp(`(?<![\\p{L}\\p{N}_])(${pseudo}|${slug})(?![\\p{L}\\p{N}_])`, 'iu');
    const equipes: { slug: string }[] = (await (await request.get('/api/v1/teams?page=1')).json()).teams.concat(
      (await (await request.get('/api/v1/teams?page=2')).json()).teams,
    );
    expect(equipes.map((equipe) => equipe.slug)).toContain(team);
    for (const adresse of ['/teams/cotonou-titans', `/teams/${team}`, `/en/teams/${team}`, '/jeux/tekken-8']) {
      const reponse = await request.get(adresse);

      expect(reponse.status(), adresse).toBe(200);
      expect(await reponse.text(), adresse).not.toMatch(trace);
    }
    for (const adresse of ['/teams', '/teams?page=2', '/joueurs', '/joueurs?page=2']) {
      expect(await (await request.get(adresse)).text(), adresse).not.toMatch(trace);
    }
  });
}

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('le lien court mène au profil, lisible en entier', async ({ page, request }) => {
    const fiche = await lireFiche(request, 'kpakpato');
    await page.goto('/j/kpakpato');

    await expect(page).toHaveURL(/\/joueurs\/kpakpato$/);
    await expect(page.locator('h1')).toHaveText('Kpakpato');
    await expect(titresDesBlocs(page)).toHaveText(attendus(fiche, BLOCS.fr));
    await expect(page.locator('.c-history-table__ligne')).toHaveCount(fiche.passages.length);
    await expect(page.locator('.c-share-card .c-qr')).toBeVisible();
    await page.locator('.c-profile-header__actions .c-share-panel__declencheur').click();
    await expect(page).toHaveURL(/\/qr\/j\/kpakpato$/);
  });
});
