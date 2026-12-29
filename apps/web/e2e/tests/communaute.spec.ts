// Fiche d'une communauté, ses liens et sa protection, avec les données de « make e2e-fixtures »
// (apps/api/apps/communautes/demo.py). Les redirections « /k/… » sont lues, jamais suivies.
import { type APIRequestContext, expect, type Locator, type Page, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { prepareZXingModule, readBarcodes } from 'zxing-wasm/reader';
import { verifierAccessibilite } from '../outils/accessibilite';
import { attendreHydratation } from '../outils/hydratation';
import { responsableDuLieuHabituel } from '../outils/lieu-habituel';
import { zonesTropPetites } from '../outils/zone-tactile';

// Par défaut, la bibliothèque télécharge son wasm d'un CDN
const wasm = createRequire(import.meta.url).resolve('zxing-wasm/reader/zxing_reader.wasm');
prepareZXingModule({ overrides: { wasmBinary: new Uint8Array(readFileSync(wasm)).buffer } });

type Fiche = {
  slug: string;
  nom: string;
  jeux: { nom: string }[];
  ville: string | null;
  membres: number;
  creation: number | null;
  lien: { code: string };
  liens: { service: string; nom: string; controle: string }[];
  tournois: { nombre: number; a_venir: unknown[]; passes: unknown[] };
  similaires: { slug: string }[];
};
type Ligne = { slug: string; nom: string; ville: string | null; jeux: unknown[]; plateformes: unknown[] };

const SLUG = 'tekken-cotonou';
const CHEMIN = `/communautes/${SLUG}`;
const GROUPE = /^https:\/\/(chat\.whatsapp\.com\/|whatsapp\.com\/channel\/)/;

const lireFiche = async (request: APIRequestContext, slug: string, langue = 'fr'): Promise<Fiche> =>
  (await request.get(`/api/v1/communautes/${slug}?langue=${langue}`)).json();

async function toutes(request: APIRequestContext): Promise<Ligne[]> {
  const lignes: Ligne[] = [];
  for (let page = 1; ; page += 1) {
    const annuaire = await (await request.get(`/api/v1/communautes?page=${page}`)).json();
    lignes.push(...annuaire.communautes);
    if (lignes.length >= annuaire.total) return lignes;
  }
}

const debordement = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
/** Les titres des blocs de la page, sans ceux des dialogues fermés. */
const titres = (page: Page) => page.locator('main h2:not(dialog h2)');
const boutons = (page: Page) => page.locator('.c-join-links__lien');
const partager = (page: Page) => page.locator('.c-join-links .c-share-panel__declencheur');
const signaler = (page: Page) => page.getByRole('link', { name: /Signaler un lien|Report a link/ });
const chiffres = async (page: Page) =>
  (await page.locator('.c-community-header__valeur').allInnerTexts()).map((texte) =>
    Number(texte.split('\n')[0]!.replace(/\D/g, '')),
  );

const capturer = async (page: Page, nom: string) => {
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({
    path: `resultats/captures/${nom}.png`,
    fullPage: true,
    style: 'nextjs-portal { display: none }',
  });
};

async function ouvrirPanneau(page: Page): Promise<Locator> {
  await expect(partager(page)).toHaveAttribute('aria-haspopup', 'dialog');
  await partager(page).click();
  const panneau = page.getByRole('dialog');
  await expect(panneau).toBeVisible();
  await panneau.evaluate(async (e) => {
    await Promise.all(e.getAnimations().map((a) => a.finished));
  });
  return panneau;
}

async function lireQr(panneau: Locator): Promise<string> {
  const image = await panneau.locator('.c-qr').screenshot({ style: 'nextjs-portal { display: none }' });
  const [resultat] = await readBarcodes(image, { formats: ['QRCode'], tryHarder: true });
  return resultat?.text ?? '';
}

for (const { prefixe, langue, accueil, annuaire, rejoindre, blocs, controle, onglet } of [
  {
    prefixe: '',
    langue: 'fr',
    accueil: 'Accueil',
    annuaire: 'Communautés',
    rejoindre: 'Rejoindre',
    blocs: ['Rejoindre la communauté', 'Tournois en cours et à venir', 'Tournois passés', 'Communautés similaires'],
    controle: 'dernier contrôle le',
    onglet: '(nouvel onglet)',
  },
  {
    prefixe: '/en',
    langue: 'en',
    accueil: 'Home',
    annuaire: 'Communities',
    rejoindre: 'Join',
    blocs: ['Join the community', 'Current and upcoming tournaments', 'Past tournaments', 'Similar communities'],
    controle: 'last check on',
    onglet: '(opens in a new tab)',
  },
] as const) {
  test(`${prefixe}${CHEMIN} : en-tête, liens et blocs, accessible, sans débordement`, async ({
    page,
    request,
  }, info) => {
    const fiche = await lireFiche(request, SLUG, langue);
    const reponse = await page.goto(`${prefixe}${CHEMIN}`);

    expect(reponse?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', langue);
    await expect(page.locator('h1')).toHaveText([fiche.nom]);
    await expect(page.locator('.c-breadcrumb__etape')).toContainText([accueil, annuaire, fiche.nom]);
    const { membres, tournois, liens, creation } = fiche;
    expect(await chiffres(page)).toEqual([membres, tournois.nombre, liens.length, creation].filter(Boolean));
    expect(liens.length).toBeGreaterThan(1);
    await expect(boutons(page).locator('.c-join-links__nom')).toHaveText(
      liens.map(({ nom }) => `${rejoindre} · ${nom}`),
    );
    for (const [rang, { nom }] of liens.entries()) {
      // La précision, quand il y en a une, se lit entre la plateforme et la mention
      const attendu = new RegExp(`^${rejoindre} · ${nom}\\b.*${onglet.replace(/[()]/g, '\\$&')}$`);
      await expect(boutons(page).nth(rang)).toHaveAccessibleName(attendu);
    }
    const ancien = liens.map((lien) => lien.controle).sort()[0]!;
    await expect(page.locator('.c-join-links__controle time')).toHaveAttribute('datetime', ancien);
    await expect(page.locator('.c-join-links__controle')).toContainText(controle);
    const presents = [true, tournois.a_venir.length > 0, tournois.passes.length > 0, fiche.similaires.length > 0];
    await expect(titres(page)).toHaveText(blocs.filter((_, rang) => presents[rang]));
    // Aucun conteneur sans contenu
    expect(await page.locator('.p-communaute__blocs > :empty').count()).toBe(0);
    await verifierAccessibilite(page);
    expect(await debordement(page)).toBe(0);
    const cibles = page.locator(
      '.c-join-links__lien, .c-join-links__actions > a, .c-breadcrumb__lien, .p-communaute__similaires a:visible',
    );
    await page.evaluate(() => document.fonts.ready);
    expect(await zonesTropPetites(await cibles.all())).toEqual([]);
    await page.evaluate(() => window.scrollTo(0, 0));
    await capturer(page, `communaute-${langue}-${info.project.name}`);
  });
}

test('un contenu resté en français est annoncé sur la page anglaise, et là seulement', async ({ page }, info) => {
  // Présentation saisie en français seulement
  await page.goto('/en/communautes/tekken-parakou');
  const mention = page.locator('.c-lang-notice');

  await expect(mention).toHaveText(['Available in French only']);
  await expect(mention).toBeVisible();
  await expect(page.locator('.c-community-header__presentation')).toHaveAttribute('lang', 'fr');
  await verifierAccessibilite(page);
  expect(await debordement(page)).toBe(0);
  await capturer(page, `communaute-non-traduite-en-${info.project.name}`);

  for (const chemin of ['/communautes/tekken-parakou', `/en${CHEMIN}`]) {
    await page.goto(chemin);
    await expect(page.locator('h1')).toBeVisible();
    await expect(mention, chemin).toHaveCount(0);
  }
});

test('« Rejoindre » vient juste après le nom sous 1024 px, à droite au-delà', async ({ page }) => {
  await page.goto(CHEMIN);
  const nom = (await page.locator('h1').boundingBox())!;
  const encadre = (await page.locator('.c-community-header__rejoindre').boundingBox())!;
  const suite = (await page.locator('.c-community-header__suite').boundingBox())!;

  if (page.viewportSize()!.width < 1024) {
    expect(encadre.y).toBeGreaterThan(nom.y);
    expect(encadre.y + encadre.height).toBeLessThanOrEqual(suite.y);
  } else {
    expect(encadre.x).toBeGreaterThan(suite.x + suite.width - 1);
  }
});

test('« /k/tkc/wa » répond 302 vers un groupe, sans être suivie ; son QR est servi', async ({ request }) => {
  for (const methode of ['get', 'head'] as const) {
    const reponse = await request[methode]('/k/tkc/wa', { maxRedirects: 0 });

    expect(reponse.status(), methode).toBe(302);
    expect(reponse.headers()['location'], methode).toMatch(GROUPE);
    expect(reponse.headers()['cache-control'], methode).toContain('no-store');
  }
  for (const format of ['svg', 'png']) {
    expect((await request.get(`/qr/k/tkc/wa.${format}`)).status(), format).toBe(200);
  }
});

for (const prefixe of ['', '/en']) {
  test(`${prefixe}${CHEMIN} : ni adresse de groupe ni responsable du lieu, panneau ouvert compris`, async ({
    page,
    request,
  }) => {
    const langue = prefixe ? 'en' : 'fr';
    const { liens, lien } = await lireFiche(request, SLUG, langue);
    await page.goto(`${prefixe}${CHEMIN}`);
    const panneau = await ouvrirPanneau(page);
    const corps = [];
    for (const { nom } of liens) {
      await panneau.locator('.c-share-panel__option', { hasText: nom }).click();
      corps.push(await page.content());
    }
    const serialisee = await request.get(`${prefixe}${CHEMIN}`, { headers: { RSC: '1' } });
    // Sans ce témoin, une réponse vide ou une page HTML passerait
    expect(serialisee.headers()['content-type']).toContain('text/x-component');
    const donnees = await serialisee.text();
    expect(donnees).toContain(`/k/${lien.code}`);
    corps.push(
      await (await request.get(`${prefixe}${CHEMIN}`)).text(),
      donnees,
      await (await request.get(`/api/v1/communautes/${SLUG}?langue=${langue}`)).text(),
    );

    for (const prive of await responsableDuLieuHabituel(request, SLUG)) {
      for (const texte of corps) expect(texte, prive).not.toContain(prive);
    }

    for (const { service } of liens) {
      const reponse = await request.get(`/k/${lien.code}/${service}`, { maxRedirects: 0 });
      expect(reponse.status(), service).toBe(302);
      const groupe = reponse.headers()['location']!.replace('https://', '');
      for (const texte of corps) expect(texte, service).not.toContain(groupe);
    }
  });
}

test('le panneau Partager suit la plateforme choisie', async ({ page, request }, info) => {
  const { liens } = await lireFiche(request, SLUG);
  await page.goto(CHEMIN);
  const panneau = await ouvrirPanneau(page);
  const champ = panneau.getByRole('textbox', { name: 'Lien à partager' });
  await expect(panneau.getByRole('radio')).toHaveCount(liens.length + 1);

  for (const [nom, chemin] of [
    ['Fiche', '/k/tkc'],
    [liens[0]!.nom, `/k/tkc/${liens[0]!.service}`],
    ['Fiche', '/k/tkc'],
  ] as const) {
    await panneau.locator('.c-share-panel__option', { hasText: nom }).click();
    await expect(panneau.getByRole('radio', { name: nom })).toBeChecked();

    expect(new URL(await lireQr(panneau)).pathname).toBe(chemin);
    await expect(champ).toHaveValue(new RegExp(`${chemin}$`));
    await expect(panneau.getByRole('link', { name: 'PNG' })).toHaveAttribute('href', `/qr${chemin}.png`);
    await expect(panneau.getByRole('link', { name: 'SVG' })).toHaveAttribute('href', `/qr${chemin}.svg`);
    await expect(panneau.getByRole('link', { name: 'Afficher en plein écran' })).toHaveAttribute(
      'href',
      `/qr${chemin}`,
    );
  }
  await verifierAccessibilite(page);
  await page.screenshot({
    path: `resultats/captures/communaute-panneau-${info.project.name}.png`,
    style: 'nextjs-portal { display: none }',
  });
});

for (const [prefixe, libelle] of [
  ['', 'Signaler un lien'],
  ['/en', 'Report a link'],
] as const) {
  test(`${prefixe}${CHEMIN} : « ${libelle} » préremplit la page concernée`, async ({ page }) => {
    await page.goto(`${prefixe}${CHEMIN}`);
    await page.getByRole('link', { name: libelle }).click();

    await expect(page).toHaveURL(new RegExp(`${prefixe}/contact\\?objet=signalement`));
    await expect(page.locator('#champ-objet')).toHaveValue('signalement');
    const champ = page.locator('#champ-page_concernee');
    await expect(champ).toHaveValue(CHEMIN);
    await attendreHydratation(champ);
    await champ.fill('fbse.bj/autre');
    await expect(champ).toHaveValue('fbse.bj/autre');
  });
}

test('les cas limites : nationale, sans lien, trois jeux, nom très long', async ({ page, request }, info) => {
  const lignes = await toutes(request);
  const nationale = lignes.find(({ ville }) => !ville)!;
  const sansLien = lignes.find(({ plateformes }) => plateformes.length === 0)!;
  const troisJeux = lignes.find(({ jeux }) => jeux.length >= 3)!;
  const longue = lignes.find(({ nom }) => nom.length > 60)!;
  for (const cas of [nationale, sansLien, troisJeux, longue]) expect(cas).toBeDefined();

  for (const [prefixe, mot] of [
    ['', 'Nationale'],
    ['/en', 'Nationwide'],
  ] as const) {
    await page.goto(`${prefixe}/communautes/${nationale.slug}`);
    await expect(page.locator('.c-community-header__infos li').filter({ hasText: mot })).toHaveCount(1);
  }

  await page.goto(`/communautes/${sansLien.slug}`);
  await expect(partager(page)).toBeVisible();
  await expect(boutons(page)).toHaveCount(0);
  await expect(signaler(page)).toHaveCount(0);
  // Les cartes des communautés similaires ont leurs propres liens : seul l'en-tête compte
  await expect(page.locator('.c-community-header a[href^="/k/"]')).toHaveCount(0);
  await verifierAccessibilite(page);
  await capturer(page, `communaute-sans-lien-${info.project.name}`);

  const { jeux } = await lireFiche(request, troisJeux.slug);
  await page.goto(`/communautes/${troisJeux.slug}`);
  for (const { nom } of jeux) await expect(page.locator('.c-community-header__infos')).toContainText(nom);

  await page.goto(`/communautes/${longue.slug}`);
  await expect(page.locator('h1')).toHaveText(longue.nom);
  expect(await debordement(page)).toBe(0);
  await capturer(page, `communaute-nom-long-${info.project.name}`);
});

test('des noms de 80 caractères, avec et sans espace, n’élargissent pas la page', async ({ page }) => {
  await page.goto(CHEMIN);
  await page.evaluate(() => document.fonts.ready);
  const textes = page.locator(
    '.c-community-header__titre, .c-community-header__infos li, .c-community-header__lieu span, ' +
      '.c-community-directory__titre a, .c-tournament-list__nom, .c-tournament-list__lieu, .c-breadcrumb__texte',
  );

  for (const [nom, long] of [
    ['colle', 'W'.repeat(80)],
    ['espaces', 'Wawa '.repeat(16)],
  ]) {
    await textes.evaluateAll((elements, texte) => elements.forEach((e) => (e.textContent = texte!)), long);

    expect(await debordement(page), nom).toBe(0);
  }
});

test('inconnue, non publiée ou lien absent : 404', async ({ page, request }) => {
  for (const prefixe of ['', '/en']) {
    for (const slug of ['inconnue', 'communaute-fermee-demo']) {
      const reponse = await page.goto(`${prefixe}/communautes/${slug}`);

      expect(reponse?.status(), `${prefixe}/${slug}`).toBe(404);
      await expect(page.locator('body')).not.toContainText('Communauté fermée');
    }
  }
  for (const chemin of ['/k/inconnu/wa', '/k/ferme/wa', '/k/tkc/tg', '/k/ntg/wa']) {
    expect((await request.get(chemin, { maxRedirects: 0 })).status(), chemin).toBe(404);
  }
});

test('le lieu habituel et les tournois mènent à leurs pages, « Voir tout » à l’annuaire filtré', async ({
  page,
  request,
}) => {
  for (const prefixe of ['', '/en']) {
    await page.goto(`${prefixe}${CHEMIN}`);

    const lieu = page.locator('.c-community-header').getByRole('link', { name: 'Cyber Akpakpa' });
    await expect(lieu).toHaveAttribute('href', `${prefixe}/lieux/cyber-akpakpa`);
    expect((await request.get((await lieu.getAttribute('href'))!, { maxRedirects: 0 })).status()).toBe(200);
    const { tournois } = await lireFiche(request, SLUG, 'fr');
    for (const [bloc, suite, liste] of [
      ['tournois', '', tournois.a_venir],
      ['passes', '&statut=termine', tournois.passes],
    ] as const) {
      expect(liste.length, bloc).toBeGreaterThan(0);
      const tout = page.locator(`.p-communaute__${bloc} .p-communaute__tout`);
      await expect(tout).toHaveAttribute('href', `${prefixe}/tournois?communaute=${SLUG}${suite}`);
      expect((await tout.boundingBox())!.height, bloc).toBeGreaterThanOrEqual(44);
      const lignes = page.locator(`.p-communaute__${bloc} a.c-tournament-list__ligne`);
      await expect(lignes).toHaveCount(liste.length);
      for (const ligne of await lignes.all()) {
        const href = (await ligne.getAttribute('href'))!;
        expect(href.startsWith(`${prefixe}/tournois/`), href).toBe(true);
        expect((await request.get(href, { maxRedirects: 0 })).status(), href).toBe(200);
      }
    }
  }
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('contenu entier, boutons « Rejoindre », « Partager » mène au plein écran', async ({ page, request }) => {
    const fiche = await lireFiche(request, SLUG);
    await page.goto(CHEMIN);

    await expect(page.locator('h1')).toHaveText(fiche.nom);
    await expect(boutons(page)).toHaveCount(fiche.liens.length);
    for (const [rang, { service }] of fiche.liens.entries()) {
      await expect(boutons(page).nth(rang)).toHaveAttribute('href', `/k/tkc/${service}`);
    }
    await partager(page).click();
    await expect(page).toHaveURL(/\/qr\/k\/tkc$/);
  });
});
