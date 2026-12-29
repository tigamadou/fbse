// Fiche d'un lieu et son lien court, avec les données de « make e2e-fixtures » (apps/api/apps/lieux/demo.py). La page
// n'est pas encore liée depuis le site : on l'ouvre par son adresse.
import { type APIRequestContext, expect, type Page, test } from '@playwright/test';
import { verifierAccessibilite } from '../outils/accessibilite';
import { attendreHydratation } from '../outils/hydratation';
import { zonesTropPetites } from '../outils/zone-tactile';

type Fiche = {
  slug: string;
  nom: string;
  ville: string;
  adresse: string;
  photos: { image: { partage: string }; description: string }[];
  responsable: { nom: string; telephone: string; courriel: string } | null;
  accueille_tournois: boolean;
  capacite: number | null;
  postes: number | null;
  detail_postes: string;
  equipements: string[];
  connexion: string;
  horaires: string;
  tournois: { nombre: number; a_venir: unknown[]; passes: unknown[] };
  lien: { prefixe: string; code: string };
};

// Constantes de la démonstration (apps/api/apps/lieux/demo.py)
const COMPLET = 'cyber-akpakpa'; // code « akp », douze photos, coordonnées, responsable avec accord
const LONG = 'complexe-multisports-et-culturel-intercommunal-des-jeunes-de-la-vallee-demo'; // ni photo, ni capacité
const SANS_ACCORD = 'salle-pahou';
const PRIVE_DE_PAHOU = ['Responsable Pahou (démo)', '+229 01 00 00 00 02'];
const SANS_TOURNOI = 'maison-des-jeunes'; // n'accueille pas de tournois
const SANS_COORDONNEES = 'palais-des-sports';
const NON_PUBLIE = { slug: 'salle-fermee-demo', code: 'cache' };

const lireFiche = async (request: APIRequestContext, slug: string, langue = 'fr'): Promise<Fiche> =>
  (await request.get(`/api/v1/lieux/${slug}?langue=${langue}`)).json();
const debordement = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const titresDesBlocs = (page: Page) => page.locator('.p-lieu__blocs > div > section > .p-lieu__tete > h2');
const partager = (page: Page) => page.locator('.c-venue-header__actions .c-share-panel__declencheur');
const itineraire = (page: Page) => page.locator('.c-venue-header__actions > a[target="_blank"]');
const images = (page: Page) => page.locator('.c-venue-gallery img');
const TITRES = {
  fr: [
    'Caractéristiques',
    'Tournois en cours et à venir',
    'Tournois passés',
    'Responsable',
    'Organiser ici',
    'Partager ce lieu',
  ],
  en: [
    'Features',
    'Current and upcoming tournaments',
    'Past tournaments',
    'Contact person',
    'Organise here',
    'Share this venue',
  ],
};

/** Les titres dus à ce que rend l'API : aucun bloc vide, aucun bloc oublié. */
function attendus(fiche: Fiche, titres: string[]): string[] {
  const { capacite, postes, detail_postes, equipements, connexion, horaires, tournois } = fiche;
  const montres = [
    Boolean(capacite || postes || detail_postes || equipements.length || connexion || horaires || tournois.nombre),
    tournois.a_venir.length > 0,
    tournois.passes.length > 0,
    Boolean(fiche.responsable),
    fiche.accueille_tournois,
    true,
  ];

  return titres.filter((_titre, rang) => montres[rang]);
}

const capturer = (page: Page, nom: string) =>
  page.screenshot({ path: `resultats/captures/${nom}.png`, fullPage: true, style: 'nextjs-portal { display: none }' });

/** Charge les photos différées avant une capture. */
async function chargerPhotos(page: Page): Promise<void> {
  for (const image of await images(page).all()) {
    if (await image.isVisible()) await image.evaluate((e: HTMLImageElement) => ((e.loading = 'eager'), e.decode()));
  }
  await page.locator('.c-venue-gallery__rangee').evaluateAll((rangees) => rangees.forEach((r) => (r.scrollLeft = 0)));
}

for (const { prefixe, langue, accueil, annuaire } of [
  { prefixe: '', langue: 'fr', accueil: 'Accueil', annuaire: 'Lieux' },
  { prefixe: '/en', langue: 'en', accueil: 'Home', annuaire: 'Venues' },
] as const) {
  test(`${prefixe}/lieux/${COMPLET} : la fiche complète, accessible, sans débordement`, async ({
    page,
    request,
  }, info) => {
    const fiche = await lireFiche(request, COMPLET, langue);
    const reponse = await page.goto(`${prefixe}/lieux/${COMPLET}`);

    expect(reponse?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', langue);
    await expect(page.locator('h1')).toHaveText([fiche.nom]);
    await expect(page.locator('.c-breadcrumb__etape')).toContainText([accueil, annuaire, fiche.nom]);
    await expect(titresDesBlocs(page)).toHaveText(TITRES[langue]);
    expect(attendus(fiche, TITRES[langue])).toEqual(TITRES[langue]);
    await expect(page.locator('.c-lang-notice')).toHaveCount(0);
    for (const [bloc, suite, liste] of [
      ['a-venir', '', fiche.tournois.a_venir],
      ['passes', '&statut=termine', fiche.tournois.passes],
    ] as const) {
      const tout = page.locator(`.p-lieu__${bloc} .p-lieu__tout`);
      await expect(tout).toHaveAttribute('href', `${prefixe}/tournois?lieu=${COMPLET}${suite}`);
      expect((await tout.boundingBox())!.height, bloc).toBeGreaterThanOrEqual(44);
      const lignes = page.locator(`.p-lieu__${bloc} a.c-tournament-list__ligne`);
      await expect(lignes).toHaveCount(liste.length);
      for (const ligne of await lignes.all()) {
        const href = (await ligne.getAttribute('href'))!;
        expect(href.startsWith(`${prefixe}/tournois/`), href).toBe(true);
        expect((await request.get(href, { maxRedirects: 0 })).status(), href).toBe(200);
      }
    }
    await verifierAccessibilite(page);
    expect(await debordement(page)).toBe(0);
    await page.evaluate(() => document.fonts.ready);
    const cibles = page.locator(
      '.c-venue-header__actions > *:not(dialog), .c-venue-contact a, .p-lieu__organiser a, .c-share-card a, .c-breadcrumb__lien, .c-venue-gallery summary',
    );
    expect(await zonesTropPetites(await cibles.all())).toEqual([]);
    await chargerPhotos(page);
    await page.evaluate(() => window.scrollTo(0, 0));
    await capturer(page, `lieu-complet-${langue}-${info.project.name}`);
  });
}

test('un texte saisi en français seul : la page anglaise le dit une fois', async ({ page }) => {
  await page.goto('/en/lieux/cyber-peaks');

  await expect(page.locator('.c-lang-notice')).toHaveCount(1);
  await expect(page.locator('.c-venue-specs [lang="fr"]')).toHaveCount(1);
});

test('« Itinéraire » : les coordonnées, sinon le nom et l’adresse, sans rien charger d’ailleurs', async ({
  page,
  request,
  baseURL,
}) => {
  const externes: string[] = [];
  page.on('request', (requete) => {
    const url = new URL(requete.url());
    if (url.protocol.startsWith('http') && /google|gstatic|openstreetmap/.test(url.host)) externes.push(url.host);
  });
  expect(baseURL).toBeTruthy();
  const destination = async (slug: string) => {
    await page.goto(`/lieux/${slug}`, { waitUntil: 'networkidle' });
    await expect(itineraire(page)).toHaveAttribute('target', '_blank');
    const url = new URL((await itineraire(page).getAttribute('href'))!);
    expect(url.origin + url.pathname).toBe('https://www.google.com/maps/dir/');
    return url.searchParams.get('destination');
  };

  expect(await destination(COMPLET)).toBe('6.3604,2.4632');
  const { nom, adresse, ville } = await lireFiche(request, SANS_COORDONNEES);
  expect(await destination(SANS_COORDONNEES)).toBe(`${nom}, ${adresse}, ${ville}, Bénin`);
  expect(externes).toEqual([]);
});

test('contact sans accord : ni bloc, ni nom, ni téléphone, dans la page comme dans l’API', async ({
  page,
  request,
}) => {
  await page.goto(`/lieux/${SANS_ACCORD}`);
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('.p-lieu__responsable')).toHaveCount(0);

  for (const adresse of [`/lieux/${SANS_ACCORD}`, `/en/lieux/${SANS_ACCORD}`, `/api/v1/lieux/${SANS_ACCORD}`]) {
    const texte = await (await request.get(adresse)).text();
    for (const prive of PRIVE_DE_PAHOU) expect(texte, adresse).not.toContain(prive);
  }
});

test('un lieu qui n’accueille pas de tournois n’a pas « Organiser ici »', async ({ page }) => {
  await page.goto(`/lieux/${SANS_TOURNOI}`);

  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('.p-lieu__organiser')).toHaveCount(0);
});

test('les cas limites : aucun titre orphelin, aucun conteneur vide, aucun débordement', async ({
  page,
  request,
}, info) => {
  for (const slug of [LONG, SANS_ACCORD, SANS_TOURNOI, SANS_COORDONNEES]) {
    const fiche = await lireFiche(request, slug);
    const reponse = await page.goto(`/lieux/${slug}`);

    expect(reponse?.status(), slug).toBe(200);
    await expect(page.locator('h1')).toHaveText(fiche.nom);
    await expect(titresDesBlocs(page), slug).toHaveText(attendus(fiche, TITRES.fr));
    await expect(page.locator('.p-lieu__blocs :is(section, div, ul):empty'), slug).toHaveCount(0);
    await expect(images(page)).toHaveCount(fiche.photos.length);
    await expect(page.locator('.c-venue-gallery')).toHaveCount(fiche.photos.length ? 1 : 0);
    expect(await debordement(page), slug).toBe(0);
    await chargerPhotos(page);
    await capturer(page, `lieu-${slug.slice(0, 16)}-fr-${info.project.name}`);
  }
});

test('un nom de 80 caractères et une adresse de 160, sans espace, n’élargissent pas la page', async ({
  page,
}, info) => {
  await page.goto(`/lieux/${COMPLET}`);
  await attendreHydratation(partager(page));
  await page.locator('.c-venue-header__titre').evaluate((e) => (e.textContent = 'W'.repeat(80)));
  await page.locator('.c-venue-header__adresse').evaluate((e) => (e.textContent = 'W'.repeat(160)));
  await page.locator('.c-breadcrumb__texte[aria-current="page"]').evaluate((e) => (e.textContent = 'W'.repeat(80)));

  expect(await debordement(page)).toBe(0);
  await capturer(page, `lieu-long-fr-${info.project.name}`);
});

test('« Partager » et « Partager ce lieu » donnent le même lien court', async ({ page, request }) => {
  await page.goto(`/lieux/${COMPLET}`);
  await attendreHydratation(partager(page));
  await partager(page).click();

  const champ = page.locator('dialog[open] .c-share-panel__champ');
  await expect(champ).toHaveValue(/\/l\/akp$/);
  const lien = await champ.inputValue();
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  await expect(page.locator('.c-share-card__lien')).toHaveText(lien);
  const plein = page.locator('.c-share-card a');
  await expect(plein).toHaveAttribute('href', '/qr/l/akp');
  expect((await request.get('/qr/l/akp')).status()).toBe(200);
});

test('le lien court redirige vers la fiche, quelle que soit sa casse', async ({ request }) => {
  for (const adresse of ['/l/akp', '/L/AKP']) {
    const reponse = await request.get(adresse, { maxRedirects: 0 });

    expect(reponse.status(), adresse).toBe(302);
    expect(reponse.headers().location, adresse).toMatch(new RegExp(`/lieux/${COMPLET}$`));
  }
});

test('un lieu non publié répond 404 partout, comme un lieu inconnu', async ({ request }) => {
  const { slug, code } = NON_PUBLIE;

  for (const adresse of [
    `/lieux/${slug}`,
    `/en/lieux/${slug}`,
    `/api/v1/lieux/${slug}`,
    `/api/v1/etats/lieux/${slug}`,
    `/l/${code}`,
    '/lieux/inconnu',
  ]) {
    expect((await request.get(adresse, { maxRedirects: 0 })).status(), `GET ${adresse}`).toBe(404);
    expect((await request.head(adresse, { maxRedirects: 0 })).status(), `HEAD ${adresse}`).toBe(404);
  }
});

for (const { prefixe, langue } of [
  { prefixe: '', langue: 'fr' },
  { prefixe: '/en', langue: 'en' },
]) {
  test(`${prefixe}/lieux : la 404 d’un lieu non publié est habillée, comme celle d’un lieu inconnu`, async ({
    page,
  }) => {
    for (const adresse of [`${prefixe}/lieux/${NON_PUBLIE.slug}`, `${prefixe}/lieux/inconnu`]) {
      expect((await page.goto(adresse))?.status(), adresse).toBe(404);
      await expect(page.locator('html'), adresse).toHaveAttribute('lang', langue);
      await expect(page.locator('.c-site-header'), adresse).toBeVisible();
      await expect(page.locator('h1'), adresse).toHaveCount(1);
    }
  });
}

test('l’aperçu de partage : la première photo ou le sigle, jamais le responsable', async ({ page, request }) => {
  const fiche = await lireFiche(request, COMPLET);
  const image = page.locator('meta[property="og:image"]');
  await page.goto(`/lieux/${COMPLET}`);

  // Rendue absolue sur l'adresse du site
  expect(new URL((await image.getAttribute('content'))!).pathname).toBe(fiche.photos[0]!.image.partage);
  const entete = await page.locator('head').innerHTML();
  const contacts = Object.values(fiche.responsable!).filter(Boolean);
  expect(contacts).toHaveLength(3);
  for (const prive of [...contacts, fiche.adresse]) expect(entete).not.toContain(prive);

  await page.goto(`/lieux/${LONG}`);
  await expect(image).toHaveAttribute('content', /\/partage\/defaut\.jpg$/);
});

/** Chaque photo de la fiche se voit, au besoin après défilement, et se charge. */
async function toutesLesPhotosSeMontrent(page: Page, nombre: number): Promise<void> {
  await expect(images(page)).toHaveCount(nombre);
  for (const image of await images(page).all()) {
    await image.scrollIntoViewIfNeeded();
    await expect(image).toBeVisible();
    await expect.poll(() => image.evaluate((e: HTMLImageElement) => e.naturalWidth)).toBeGreaterThan(0);
  }
}

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('le lien court mène à la fiche, lisible en entier, photos comprises', async ({ page, request }) => {
    test.slow();
    const fiche = await lireFiche(request, COMPLET);
    await page.goto('/l/akp');

    await expect(page).toHaveURL(new RegExp(`/lieux/${COMPLET}$`));
    await expect(page.locator('h1')).toHaveText(fiche.nom);
    await expect(titresDesBlocs(page)).toHaveText(TITRES.fr);
    await page.locator('.c-venue-gallery summary').click();
    await toutesLesPhotosSeMontrent(page, fiche.photos.length);
    await partager(page).click();
    await expect(page).toHaveURL(/\/qr\/l\/akp$/);
  });

  test('au clavier : « + N photos » montre les autres, et le plein écran s’ouvre', async ({ page, request }) => {
    test.slow();
    const { photos } = await lireFiche(request, COMPLET);
    await page.goto(`/lieux/${COMPLET}`);
    await page.locator('.c-venue-gallery__rangee').focus();
    await page.keyboard.press('Tab');
    await expect(page.locator('.c-venue-gallery summary')).toBeFocused();
    await page.keyboard.press('Enter');

    await toutesLesPhotosSeMontrent(page, photos.length);
    await page.locator('.c-share-card a').focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/qr\/l\/akp$/);
  });
});
