// Annuaire des lieux, avec les données de « make e2e-fixtures » (apps/api/apps/lieux/demo.py). Les attendus sont lus
// dans l'API : seuls les cas voulus sont nommés. La page n'est pas encore liée depuis le site : on l'ouvre par son
// adresse.
import { type APIRequestContext, expect, type Page, test } from '@playwright/test';
import { verifierAccessibilite } from '../outils/accessibilite';
import { attendreHydratation } from '../outils/hydratation';
import { zonesTropPetites } from '../outils/zone-tactile';

type Annuaire = {
  base: number;
  total: number;
  departements: number;
  lieux: { slug: string; nom: string; photo: unknown }[];
  filtres: { villes: string[] };
};

const PAR_PAGE = 12;
const CHEMIN = '/lieux';
// Le lieu non publié de la démonstration, seul de sa ville
const NON_PUBLIE = { slug: 'salle-fermee-demo', ville: 'Lokossa' };
// Ni nom de photo, ni capacité : le nom le plus long de la démonstration
const SANS_PHOTO = 'complexe-multisports-et-culturel-intercommunal-des-jeunes-de-la-vallee-demo';

const lire = async (request: APIRequestContext, requete = ''): Promise<Annuaire> =>
  (await request.get(`/api/v1/lieux${requete}`)).json();
const attendus = ({ lieux }: Annuaire) => lieux.map(({ nom }) => nom);
const noms = (page: Page) => page.locator('.c-venue-directory__nom');
const total = (page: Page) => page.locator('.p-lieux__total');
const puces = (page: Page) => page.locator('.c-filter-chips__puce');
const parametres = (page: Page) => Object.fromEntries(new URL(page.url()).searchParams);
const debordement = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const largeur = (page: Page) => page.viewportSize()!.width;
const liste = (page: Page, nom: string) => page.locator(`.c-directory-filters__liste[name="${nom}"]`);
const libelleTotal = (n: number) => new RegExp(`^${n}\\s(lieux?|venues?)`);
const libelleFiltre = (n: number) => new RegExp(`^${n}\\s(résultats?|results?)$`);

/** Le tri : une feuille à ouvrir sous 768 px, des liens dans la page au-delà. */
async function ouvrirTri(page: Page): Promise<void> {
  if (largeur(page) < 768) await page.getByRole('button', { name: /^(Trier|Sort)/ }).click();
}

/** Les listes sont dans un volet sous 1024 px. */
async function ouvrirFiltres(page: Page): Promise<void> {
  if (largeur(page) < 1024) await page.getByRole('button', { name: 'Filtres', exact: true }).click();
}

for (const { prefixe, langue, accueil, titre, departements } of [
  { prefixe: '', langue: 'fr', accueil: 'Accueil', titre: 'Lieux', departements: 'départements' },
  { prefixe: '/en', langue: 'en', accueil: 'Home', titre: 'Venues', departements: 'departments' },
] as const) {
  test(`${prefixe}${CHEMIN} : la première page, accessible, sans débordement`, async ({ page, request }, info) => {
    const annuaire = await lire(request, `?langue=${langue}`);
    const reponse = await page.goto(`${prefixe}${CHEMIN}`);

    expect(reponse?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', langue);
    await expect(page.locator('h1')).toHaveText(titre);
    await expect(page.locator('.c-breadcrumb__etape')).toContainText([accueil, titre]);
    await expect(total(page).locator('span')).toHaveText([
      libelleTotal(annuaire.base),
      new RegExp(`^${annuaire.departements}\\s${departements}$`),
    ]);
    expect(annuaire.base).toBeGreaterThan(PAR_PAGE);
    expect(annuaire.lieux).toHaveLength(PAR_PAGE);
    await expect(noms(page)).toHaveText(attendus(annuaire));
    await verifierAccessibilite(page);
    expect(await debordement(page)).toBe(0);
    await page.screenshot({
      path: `resultats/captures/lieux-${langue}-${info.project.name}.png`,
      fullPage: true,
      style: 'nextjs-portal { display: none }',
    });
  });
}

test('la recherche ignore les accents et la casse', async ({ page }) => {
  await page.goto(CHEMIN);
  const champ = page.getByRole('searchbox');
  await attendreHydratation(champ);
  await champ.fill('ARENE');
  await champ.press('Enter');

  await expect(page).toHaveURL(/q=ARENE/);
  await expect(noms(page)).toHaveText(['Arène Fictive (démo)']);
  await expect(total(page)).toHaveText(libelleFiltre(1));
});

for (const [nom, valeur] of [
  ['departement', 'littoral'],
  ['ville', 'Cotonou'],
  ['capacite', '300'],
  ['equipement', 'pc'],
] as const) {
  test(`le filtre « ${nom} » seul, puis sa puce le retire`, async ({ page, request }) => {
    const filtre = await lire(request, `?${nom}=${valeur}`);
    const base = await lire(request);
    expect(filtre.total).toBeLessThan(base.total);
    await page.goto(CHEMIN);
    await attendreHydratation(liste(page, nom));
    await ouvrirFiltres(page);
    await liste(page, nom).selectOption(valeur);

    await expect(page).toHaveURL(new RegExp(`${nom}=${valeur}`));
    await expect(total(page)).toHaveText(libelleFiltre(filtre.total));
    await expect(noms(page)).toHaveText(attendus(filtre));
    await expect(puces(page)).toHaveCount(1);
    // Sous 1024 px, le volet resté ouvert couvre la puce
    await page.keyboard.press('Escape');
    await page.locator('.c-filter-chips__lien').first().click();

    await expect(page).toHaveURL(/\/lieux$/);
    await expect(puces(page)).toHaveCount(0);
  });
}

test('filtres cumulés : quatre puces, « Tout effacer » revient à l’annuaire', async ({ page, request }) => {
  const cumul = 'departement=littoral&ville=Cotonou&capacite=100&equipement=pc';
  const attendu = await lire(request, `?${cumul}`);
  expect(attendu.total).toBeGreaterThan(0);
  await page.goto(`${CHEMIN}?${cumul}`);

  await expect(noms(page)).toHaveText(attendus(attendu));
  await expect(puces(page)).toHaveText([/Littoral/, /Cotonou/, /Au moins 100\splaces/, /PC/]);
  expect(await zonesTropPetites(await page.locator('.c-filter-chips__lien').all())).toEqual([]);
  await page.locator('.c-filter-chips__tout').click();

  await expect(page).toHaveURL(/\/lieux$/);
  await expect(puces(page)).toHaveCount(0);
});

test('le tri par nom, puis le retour aux tournois accueillis', async ({ page, request }) => {
  const [defaut, parNom] = [await lire(request), await lire(request, '?tri=nom')];
  expect(attendus(parNom)).not.toEqual(attendus(defaut));
  await page.goto(CHEMIN);

  for (const [libelle, annuaire] of [
    ['Nom, A à Z', parNom],
    ['Tournois accueillis', defaut],
  ] as const) {
    await ouvrirTri(page);
    await page.getByRole('link', { name: libelle }).click();
    await expect(page.locator('.c-directory-filters__lien[aria-current="true"]')).toHaveText(libelle);
    await expect(noms(page)).toHaveText(attendus(annuaire));
  }
});

test('volet « Filtres » sous 1024 px, listes dans la page au-delà', async ({ page }) => {
  await page.goto(CHEMIN);
  const bouton = page.getByRole('button', { name: 'Filtres', exact: true });
  if (largeur(page) < 1024) {
    await expect(liste(page, 'ville')).toBeHidden();
    expect(await zonesTropPetites([bouton])).toEqual([]);
  } else {
    await expect(liste(page, 'ville')).toBeVisible();
    await expect(bouton).toBeHidden();
  }
});

test('les cartes et le fil ont des zones tactiles de 44 px', async ({ page }) => {
  await page.goto(CHEMIN);

  expect(await zonesTropPetites(await page.locator('.c-venue-directory__lien').all())).toEqual([]);
  expect(await zonesTropPetites([page.locator('.c-breadcrumb__lien')])).toEqual([]);
});

test('pagination : la page 2 porte le treizième lieu, et une page hors bornes la montre', async ({ page, request }) => {
  const deuxieme = await lire(request, '?page=2');
  expect(deuxieme.lieux).toHaveLength(deuxieme.total - PAR_PAGE);
  await page.goto(CHEMIN);
  await page.locator('.c-pagination__liste a[href$="page=2"]:visible').first().click();

  await expect(page).toHaveURL(/page=2/);
  await expect(noms(page)).toHaveText(attendus(deuxieme));
  await page.goBack();
  await expect(noms(page)).toHaveText(attendus(await lire(request)));
  await page.goto(`${CHEMIN}?page=999`);
  await expect(noms(page)).toHaveText(attendus(deuxieme));
});

for (const [prefixe, message, action] of [
  ['', 'Aucun lieu trouvé pour « zzzz »', 'Tout effacer'],
  ['/en', 'No venue found for “zzzz”', 'Clear all'],
] as const) {
  test(`${prefixe}${CHEMIN}?q=zzzz : un message, et un lien qui efface tout`, async ({ page }) => {
    await page.goto(`${prefixe}${CHEMIN}?q=zzzz`);

    await expect(page.locator('.c-empty-state__titre')).toHaveText(message);
    await verifierAccessibilite(page);
    expect(await debordement(page)).toBe(0);
    await page.locator('.c-empty-state').getByRole('link', { name: action }).click();

    await expect(page).toHaveURL(new RegExp(`${prefixe}/lieux$`));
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
  const inconnues = '?page=abc&departement=..&ville=inconnue&capacite=7&equipement=zz&tri=x&sens=y';
  expect((await page.goto(`${CHEMIN}${inconnues}`))?.status()).toBe(200);
  await expect(total(page).locator('span').first()).toHaveText(libelleTotal(base));
  await expect(page.locator('.c-filter-chips')).toHaveCount(0);
  expect(erreurs).toEqual([]);
});

test('un lieu non publié n’est ni dans les pages ni dans les villes proposées', async ({ page, request }) => {
  const annuaire = await lire(request);
  expect(annuaire.filtres.villes).not.toContain(NON_PUBLIE.ville);

  for (let numero = 1; numero <= Math.ceil(annuaire.total / PAR_PAGE); numero += 1) {
    await page.goto(`${CHEMIN}?page=${numero}`);
    await expect(page.locator(`.c-venue-directory a[href$="/${NON_PUBLIE.slug}"]`)).toHaveCount(0);
  }
  await expect(liste(page, 'ville').locator(`option[value="${NON_PUBLIE.ville}"]`)).toHaveCount(0);
});

test('seuls la recherche et les filtres retirent la page de l’index', async ({ page }) => {
  for (const requete of ['?q=a', '?departement=littoral', '?capacite=300']) {
    await page.goto(`${CHEMIN}${requete}`);
    await expect(page.locator('meta[name="robots"]'), requete).toHaveAttribute('content', /noindex/);
  }
  for (const requete of ['', '?page=2', '?tri=nom', '?ville=inconnue']) {
    await page.goto(`${CHEMIN}${requete}`);
    await expect(page.locator('meta[name="robots"][content*="noindex"]'), requete).toHaveCount(0);
  }
});

test('aucun contact de responsable dans l’annuaire', async ({ request }) => {
  const contacts: string[] = [];
  const annuaire = await lire(request);
  const textes: string[] = [];
  for (let numero = 1; numero <= Math.ceil(annuaire.total / PAR_PAGE); numero += 1) {
    for (const { slug } of (await lire(request, `?page=${numero}`)).lieux) {
      const { responsable } = await (await request.get(`/api/v1/lieux/${slug}`)).json();
      contacts.push(...Object.values<string>(responsable ?? {}).filter(Boolean));
    }
    textes.push(await (await request.get(`${CHEMIN}?page=${numero}`)).text());
    textes.push(await (await request.get(`/api/v1/lieux?page=${numero}`)).text());
  }

  expect(contacts.length).toBeGreaterThan(0);
  for (const contact of contacts) expect(textes.join()).not.toContain(contact);
});

test('un nom très long ne déborde pas, et un lieu sans photo montre un aplat', async ({ page }) => {
  await page.goto(`${CHEMIN}?q=complexe`);
  const carte = page.locator('.c-venue-directory__carte');

  await expect(carte.locator(`a[href="${CHEMIN}/${SANS_PHOTO}"]`)).toHaveCount(1);
  await expect(carte.locator('img')).toHaveCount(0);
  expect(await debordement(page)).toBe(0);
  await attendreHydratation(page.getByRole('searchbox'));
  await carte.locator('.c-venue-directory__lien').evaluate((lien) => (lien.textContent = 'W'.repeat(80)));
  expect(await debordement(page)).toBe(0);
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('recherche et filtres par envoi, tri et pages par leurs liens, carte vers la fiche', async ({
    page,
    request,
  }) => {
    await page.goto(CHEMIN);
    await page.getByRole('searchbox').fill('a');
    await page.getByRole('button', { name: 'Rechercher' }).click();
    await expect(page).toHaveURL(/q=a/);

    await ouvrirFiltres(page);
    await liste(page, 'ville').selectOption('Cotonou');
    await page.getByRole('button', { name: 'Appliquer' }).click();
    await expect(page).toHaveURL(/ville=Cotonou/);
    expect(parametres(page)).toMatchObject({ q: 'a', ville: 'Cotonou' });

    await ouvrirTri(page);
    await page.getByRole('link', { name: 'Nom, A à Z' }).click();
    await expect(page).toHaveURL(/tri=nom/);
    expect(parametres(page)).toMatchObject({ q: 'a', ville: 'Cotonou', tri: 'nom' });

    await page.goto(`${CHEMIN}?tri=nom`);
    await page.locator('.c-pagination__liste a[href$="page=2"]:visible').first().click();
    await expect(page).toHaveURL(/page=2/);
    expect(parametres(page)).toEqual({ tri: 'nom', page: '2' });

    const [dernier] = (await lire(request, '?tri=nom&page=2')).lieux;
    await page.locator('.c-venue-directory__lien').first().click();
    await expect(page).toHaveURL(new RegExp(`/lieux/${dernier!.slug}$`));
    await expect(page.locator('h1')).toHaveText(dernier!.nom);
  });
});
