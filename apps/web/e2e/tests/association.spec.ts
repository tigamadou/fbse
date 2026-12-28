// Fiche d'une association, avec les données de « make e2e-fixtures » (apps/api/apps/associations/demo.py). Les teams
// sont lues dans l'API : seuls les cas voulus sont nommés.
import { type APIRequestContext, expect, type Page, test } from '@playwright/test';
import { verifierAccessibilite } from '../outils/accessibilite';
import { zonesTropPetites } from '../outils/zone-tactile';

type Fiche = {
  slug: string;
  nom: string;
  telephone: string;
  courriel: string;
  site: string;
  teams: { slug: string; nom: string }[];
};

const COMPLETE = '/associations/cotonou-esports-club';
// Sans team, ni contact, ni site, ni anglais
const DEPOUILLEE = '/associations/natitingou-mobile-league';
const NON_PUBLIEE = '/associations/association-dissoute-demo';

const lire = async (request: APIRequestContext, chemin: string): Promise<Fiche> =>
  (await request.get(`/api/v1${chemin}`)).json();
const debordement = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const contacts = (page: Page) => page.locator('.c-association-header__lien');
const titresDesCartes = (page: Page) => page.locator('.c-club-teams .c-card__lien');
const capturer = async (page: Page, nom: string) => {
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({
    path: `resultats/captures/${nom}.png`,
    fullPage: true,
    style: 'nextjs-portal { display: none }',
  });
};

for (const { prefixe, langue, accueil, titre, contact } of [
  { prefixe: '', langue: 'fr', accueil: 'Accueil', titre: 'Teams du club', contact: 'Contact de l’association' },
  { prefixe: '/en', langue: 'en', accueil: 'Home', titre: 'Club teams', contact: 'Association contact' },
] as const) {
  test(`${prefixe}${COMPLETE} : en-tête, contact et teams, accessible, sans débordement`, async ({
    page,
    request,
  }, info) => {
    const fiche = await lire(request, COMPLETE);
    expect(fiche.teams).toHaveLength(2);
    const reponse = await page.goto(`${prefixe}${COMPLETE}`);

    expect(reponse?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', langue);
    await expect(page.locator('h1')).toHaveText([fiche.nom]);
    // Présentation traduite, ou page française : rien à annoncer
    await expect(page.locator('.c-lang-notice')).toHaveCount(0);
    await expect(page.locator('.c-breadcrumb__etape')).toContainText([accueil, 'Associations', fiche.nom]);
    await expect(contacts(page)).toHaveText([fiche.telephone, fiche.courriel, /^cec\.example/]);
    await expect(page.locator('.c-association-header__contact')).toHaveAccessibleName(contact);
    await expect(contacts(page).nth(0)).toHaveAttribute('href', `tel:${fiche.telephone.replaceAll(' ', '')}`);
    await expect(contacts(page).nth(1)).toHaveAttribute('href', `mailto:${fiche.courriel}`);
    await expect(contacts(page).nth(2)).toHaveAttribute('href', fiche.site);
    await expect(contacts(page).nth(2)).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(page.locator('.p-association__titre')).toHaveText(titre);
    await expect(titresDesCartes(page)).toHaveText(fiche.teams.map(({ nom }) => nom));
    await verifierAccessibilite(page);
    expect(await debordement(page)).toBe(0);
    await page.evaluate(() => document.fonts.ready);
    const cibles = page.locator('.c-association-header__lien, .c-club-teams .c-card__lien, .c-breadcrumb__lien');
    expect(await zonesTropPetites(await cibles.all())).toEqual([]);
    await capturer(page, `association-${langue}-${info.project.name}`);
  });
}

for (const prefixe of ['', '/en']) {
  test(`${prefixe}${DEPOUILLEE} : ni contact, ni teams, aucun bloc ni titre vide`, async ({ page }, info) => {
    const reponse = await page.goto(`${prefixe}${DEPOUILLEE}`);

    expect(reponse?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveText('Natitingou Mobile League');
    await expect(page.locator('.p-association dl, .p-association section, .p-association h2')).toHaveCount(0);
    await expect(page.locator('.p-association :is(section, div, ul, dl, p):empty')).toHaveCount(0);
    const presentation = page.locator('.c-association-header__presentation');
    // Servie en français faute d'anglais, et dite comme telle sur la page anglaise
    if (prefixe) await expect(presentation).toHaveAttribute('lang', 'fr');
    else await expect(presentation).not.toHaveAttribute('lang');
    const mention = page.locator('.c-lang-notice');
    await expect(mention).toHaveText(prefixe ? ['Available in French only'] : []);
    if (prefixe) await expect(mention).toBeVisible();
    await verifierAccessibilite(page);
    expect(await debordement(page)).toBe(0);
    await capturer(page, `association-depouillee${prefixe ? '-en' : '-fr'}-${info.project.name}`);
  });
}

test('une adresse inconnue et une association non publiée répondent 404', async ({ request }) => {
  for (const chemin of ['/associations/inconnue', NON_PUBLIEE]) {
    for (const adresse of [chemin, `/en${chemin}`]) {
      expect((await request.get(adresse, { maxRedirects: 0 })).status(), adresse).toBe(404);
    }
  }
});

test('une carte mène à la page de la team, dont le club ramène à sa fiche', async ({ page, request }) => {
  const [team] = (await lire(request, COMPLETE)).teams;
  await page.goto(COMPLETE);
  await titresDesCartes(page).first().click();

  await expect(page).toHaveURL(new RegExp(`/teams/${team!.slug}$`));
  await expect(page.locator('.c-team-header__infos')).toContainText('Cotonou Esports Club');
  // Seul le nom du club est un lien
  const club = page.locator('.c-team-header__infos a');
  await expect(club).toHaveText(['Cotonou Esports Club']);
  await expect(club).toHaveAttribute('href', COMPLETE);
  await club.click();
  await expect(page).toHaveURL(new RegExp(`${COMPLETE}$`));
});

test('aucun partage, aucun code QR', async ({ page }) => {
  await page.goto(COMPLETE);

  await expect(page.locator('main [class*="c-share"], main a[href*="/qr/"]')).toHaveCount(0);
});

test('des textes très longs, avec et sans espace, n’élargissent pas la page', async ({ page }, info) => {
  await page.goto(COMPLETE);
  const textes = page.locator(
    [
      '.c-association-header__titre',
      '.c-association-header__sigle',
      '.c-association-header__lieu',
      '.c-association-header__presentation',
      '.c-association-header__lien',
      '.c-club-teams .c-card__lien',
      '.c-club-teams .c-card__ligne',
      '.c-breadcrumb__texte',
    ].join(', '),
  );

  for (const [nom, long] of [
    ['colle', 'W'.repeat(120)],
    ['espaces', 'Wawa '.repeat(24)],
    ['courriel', `${'contact.'.repeat(12)}@${'club'.repeat(20)}.example`],
  ]) {
    await textes.evaluateAll((elements, texte) => elements.forEach((e) => (e.textContent = texte!)), long);

    expect(await debordement(page), nom).toBe(0);
    await capturer(page, `association-long-${nom}-${info.project.name}`);
  }
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('tout se lit, les contacts et les teams sont des liens', async ({ page, request }) => {
    const fiche = await lire(request, COMPLETE);
    await page.goto(COMPLETE);

    await expect(page.locator('h1')).toHaveText(fiche.nom);
    await expect(page.locator('.c-association-header__presentation')).toBeVisible();
    await expect(contacts(page)).toHaveCount(3);
    await expect(titresDesCartes(page)).toHaveText(fiche.teams.map(({ nom }) => nom));
    await titresDesCartes(page).first().click();
    await expect(page).toHaveURL(new RegExp(`/teams/${fiche.teams[0]!.slug}$`));
  });
});
