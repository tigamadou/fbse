// Annuaire des associations, avec les données de « make e2e-fixtures » (apps/api/apps/associations/demo.py). Les
// attendus sont lus dans l'API : seuls les cas voulus sont nommés.
import { type APIRequestContext, expect, type Page, test } from '@playwright/test';
import { verifierAccessibilite } from '../outils/accessibilite';
import { attendreHydratation } from '../outils/hydratation';
import { zonesTropPetites } from '../outils/zone-tactile';

type Annuaire = {
  base: number;
  total: number;
  departements: number;
  associations: { slug: string; nom: string; sigle: string }[];
  filtres: { villes: string[] };
};

const CHEMIN = '/associations';
const NON_PUBLIEE = { slug: 'association-dissoute-demo', ville: 'Lokossa' };

const lire = async (request: APIRequestContext, requete = ''): Promise<Annuaire> =>
  (await request.get(`/api/v1/associations${requete}`)).json();
const attendus = ({ associations }: Annuaire) => associations.map(({ nom }) => nom);
const noms = (page: Page) => page.locator('.c-association-directory__nom');
const total = (page: Page) => page.locator('.p-associations__total');
const puces = (page: Page) => page.locator('.c-filter-chips__puce');
const debordement = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const largeur = (page: Page) => page.viewportSize()!.width;
const liste = (page: Page, nom: string) => page.locator(`.c-directory-filters__liste[name="${nom}"]`);
const libelleTotal = ({ base, departements }: Annuaire) =>
  new RegExp(`^${base}\\sassociations · ${departements}\\sdépartements$`);
const libelleFiltre = (n: number) => new RegExp(`^${n}\\srésultats?$`);

for (const { prefixe, langue, accueil, mots } of [
  { prefixe: '', langue: 'fr', accueil: 'Accueil', mots: ['associations', 'départements'] },
  { prefixe: '/en', langue: 'en', accueil: 'Home', mots: ['associations', 'departments'] },
] as const) {
  test(`${prefixe}${CHEMIN} : totaux de l’API, accessible, sans débordement`, async ({ page, request }, info) => {
    const annuaire = await lire(request);
    const reponse = await page.goto(`${prefixe}${CHEMIN}`);

    expect(reponse?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', langue);
    await expect(page.locator('h1')).toHaveText('Associations');
    await expect(page.locator('.c-breadcrumb__etape')).toContainText([accueil, 'Associations']);
    await expect(total(page)).toHaveText(
      new RegExp(`^${annuaire.base}\\s${mots[0]} · ${annuaire.departements}\\s${mots[1]}$`),
    );
    await expect(noms(page)).toHaveText(attendus(annuaire));
    await verifierAccessibilite(page);
    expect(await debordement(page)).toBe(0);
    await page.evaluate(() => document.fonts.ready);
    const cibles = page.locator('.p-associations__affilier, .c-association-directory__lien, .c-breadcrumb__lien');
    expect(await zonesTropPetites(await cibles.all())).toEqual([]);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({
      path: `resultats/captures/associations-${langue}-${info.project.name}.png`,
      fullPage: true,
      style: 'nextjs-portal { display: none }',
    });
  });
}

test('la recherche porte sur le nom et le sigle', async ({ page }) => {
  await page.goto(CHEMIN);
  const champ = page.getByRole('searchbox');
  await attendreHydratation(champ);
  await champ.fill('cec');
  await champ.press('Enter');

  await expect(page).toHaveURL(/q=cec/);
  await expect(noms(page)).toHaveText(['Cotonou Esports Club']);
  await expect(total(page)).toHaveText(libelleFiltre(1));

  await champ.fill('parakou');
  await champ.press('Enter');

  await expect(noms(page)).toHaveText(['Parakou Gamers Association']);
});

for (const [nom, valeur] of [
  ['departement', 'atlantique'],
  ['ville', 'Cotonou'],
  ['jeu', 'tekken-8'],
] as const) {
  test(`le filtre « ${nom} » seul, puis sa puce le retire`, async ({ page, request }) => {
    const filtre = await lire(request, `?${nom}=${valeur}`);
    const base = await lire(request);
    expect(filtre.total).toBeGreaterThan(0);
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

    await expect(page).toHaveURL(/\/associations$/);
    await expect(total(page)).toHaveText(libelleTotal(base));
  });
}

test('filtres cumulés, puis « Tout effacer »', async ({ page, request }) => {
  const cumul = 'departement=littoral&ville=Cotonou&jeu=tekken-8';
  const attendu = await lire(request, `?${cumul}`);
  expect(attendus(attendu)).toContain('Cotonou Esports Club');
  await page.goto(`${CHEMIN}?${cumul}`);

  await expect(noms(page)).toHaveText(attendus(attendu));
  await expect(puces(page)).toHaveText([/Littoral/, /Cotonou/, /Tekken 8/]);
  await page.locator('.c-filter-chips__tout').click();

  await expect(page).toHaveURL(/\/associations$/);
  await expect(puces(page)).toHaveCount(0);
});

// Une seule page avec la démonstration : le découpage par 12 est prouvé par le test de la page
test('une page hors bornes montre la première, sans lien de page suivante', async ({ page, request }) => {
  const annuaire = await lire(request);
  await page.goto(`${CHEMIN}?page=999`);

  await expect(noms(page)).toHaveText(attendus(annuaire));
  await expect(page.locator('.c-pagination a[href*="page="]')).toHaveCount(0);
});

for (const [prefixe, message, action] of [
  ['', 'Aucune association trouvée pour « zzzz »', 'Tout effacer'],
  ['/en', 'No association found for “zzzz”', 'Clear all'],
] as const) {
  test(`${prefixe}${CHEMIN}?q=zzzz : un message, et un lien qui efface tout`, async ({ page }) => {
    await page.goto(`${prefixe}${CHEMIN}?q=zzzz`);

    await expect(page.locator('.c-empty-state__titre')).toHaveText(message);
    await verifierAccessibilite(page);
    expect(await debordement(page)).toBe(0);
    await page.locator('.c-empty-state').getByRole('link', { name: action }).click();

    await expect(page).toHaveURL(new RegExp(`${prefixe}/associations$`));
  });
}

test('des valeurs hostiles : 200, aucune erreur, aucun filtre', async ({ page, request }) => {
  const erreurs: string[] = [];
  page.on('pageerror', (erreur) => erreurs.push(erreur.message));
  page.on('console', (message) => {
    if (message.type() === 'error') erreurs.push(message.text());
  });
  const annuaire = await lire(request);

  for (const requete of ['?q=%25_%27%22%3Cscript%3E', '?q=%00', `?ville=${'a'.repeat(61)}`]) {
    expect((await page.goto(`${CHEMIN}${requete}`))?.status(), requete).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
  }
  const inconnues = '?page=abc&jeu=inconnu&departement=..&ville=inconnue&tri=y&vue=z';
  expect((await page.goto(`${CHEMIN}${inconnues}`))?.status()).toBe(200);
  await expect(total(page)).toHaveText(libelleTotal(annuaire));
  await expect(page.locator('.c-filter-chips')).toHaveCount(0);
  expect(erreurs).toEqual([]);
});

test('l’association non publiée n’est ni listée ni comptée', async ({ page, request }) => {
  const annuaire = await lire(request);
  expect(annuaire.associations.map(({ slug }) => slug)).not.toContain(NON_PUBLIEE.slug);
  expect(annuaire.filtres.villes).not.toContain(NON_PUBLIEE.ville);
  expect(annuaire.base).toBe(6);

  await page.goto(CHEMIN);

  await expect(noms(page)).toHaveCount(6);
  await expect(page.locator(`a[href$="${NON_PUBLIEE.slug}"]`)).toHaveCount(0);
  await expect(liste(page, 'ville').locator(`option[value="${NON_PUBLIEE.ville}"]`)).toHaveCount(0);
});

for (const prefixe of ['', '/en']) {
  test(`${prefixe}${CHEMIN} : « Affilier » mène au contact, objet préchoisi`, async ({ page }) => {
    await page.goto(`${prefixe}${CHEMIN}`);
    await page.locator('.p-associations__affilier').click();

    await expect(page).toHaveURL(new RegExp(`${prefixe}/contact\\?objet=affiliation$`));
    await expect(page.locator('#champ-objet')).toHaveValue('affiliation');
  });
}

// La réponse entière, `head` et données sérialisées compris
test('aucune coordonnée d’association dans la réponse de l’annuaire', async ({ request }) => {
  const { associations } = await lire(request);
  const fiches: { nom: string; telephone: string; courriel: string }[] = await Promise.all(
    associations.map(async ({ slug }) => (await request.get(`/api/v1/associations/${slug}`)).json()),
  );
  const telephones = fiches.flatMap(({ telephone }) => (telephone ? [telephone, telephone.replaceAll(' ', '')] : []));
  const courriels = fiches.flatMap(({ courriel }) => courriel || []);
  expect(telephones.length).toBeGreaterThan(0);
  expect(courriels.length).toBeGreaterThan(0);
  const coordonnees = ['tel:', 'mailto:', ...telephones, ...courriels];
  // Témoin : la fiche, elle, les porte sous ces mêmes formes
  const avecContact = associations[fiches.findIndex((fiche) => fiche.telephone && fiche.courriel)]!;
  const temoin = await (await request.get(`${CHEMIN}/${avecContact.slug}`)).text();
  for (const forme of ['tel:', 'mailto:']) expect(temoin).toContain(forme);

  for (const adresse of [CHEMIN, `/en${CHEMIN}`, `${CHEMIN}?ville=Cotonou`]) {
    const reponse = await request.get(adresse);
    expect(reponse.status(), adresse).toBe(200);
    const corps = await reponse.text();
    expect(corps, adresse).toContain('Cotonou Esports Club');
    expect(corps, adresse).toContain('self.__next_f');
    for (const coordonnee of coordonnees) expect(corps, adresse).not.toContain(coordonnee);
  }
});

test('le pied des deux accueils mène à /associations ; l’en-tête et le menu, non', async ({ page }) => {
  // Lu depuis l’accueil : sur l’annuaire même, le choix de la langue mène à la page en cours
  for (const [accueil, adresse] of [
    ['/', CHEMIN],
    ['/en', `/en${CHEMIN}`],
  ]) {
    await page.goto(accueil!);

    await expect(page.getByRole('contentinfo').locator(`a[href="${adresse}"]`), accueil).toHaveCount(1);
    // Témoin : les liens de l'en-tête et du menu, même fermé, sont bien lus
    const entete = page.locator('.c-site-header a[href], .c-menu-mobile a[href]');
    const chemins = await entete.evaluateAll((liens) => liens.map((lien) => lien.getAttribute('href')!));
    expect(chemins, accueil).toContain(`${accueil === '/' ? '' : accueil}/teams`);
    expect(
      chemins.filter((chemin) => /^(\/en)?\/associations(\/|$)/.test(chemin)),
      accueil,
    ).toEqual([]);
  }
});

test('seuls la recherche et les filtres retirent la page de l’index', async ({ page }) => {
  for (const requete of ['?q=a', '?jeu=tekken-8', '?ville=Cotonou', '?departement=littoral']) {
    await page.goto(`${CHEMIN}${requete}`);
    await expect(page.locator('meta[name="robots"]'), requete).toHaveAttribute('content', /noindex/);
  }
  for (const requete of ['', '?page=2', '?jeu=inconnu']) {
    await page.goto(`${CHEMIN}${requete}`);
    await expect(page.locator('meta[name="robots"][content*="noindex"]'), requete).toHaveCount(0);
  }
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('recherche, filtre par « Appliquer », puce, puis la carte jusqu’à la fiche', async ({ page }) => {
    await page.goto(CHEMIN);
    await page.getByRole('searchbox').fill('o');
    await page.getByRole('button', { name: 'Rechercher' }).click();
    await expect(page).toHaveURL(/q=o/);

    if (largeur(page) < 1024) await page.getByRole('button', { name: 'Filtres', exact: true }).click();
    await liste(page, 'ville').selectOption('Cotonou');
    await page.getByRole('button', { name: 'Appliquer' }).click();
    await expect(page).toHaveURL(/ville=Cotonou/);
    await expect(noms(page)).toHaveText(['Cotonou Esports Club']);

    // La puce de la recherche : la retirer garde le filtre
    await page.goto(`${CHEMIN}?q=o&ville=Cotonou`);
    await page.locator('.c-filter-chips__lien').first().click();
    await expect(page).toHaveURL(/\/associations\?ville=Cotonou$/);

    await page.getByRole('link', { name: 'Cotonou Esports Club' }).click();
    await expect(page).toHaveURL(/\/associations\/cotonou-esports-club$/);
    await expect(page.locator('h1')).toHaveText('Cotonou Esports Club');
  });
});
