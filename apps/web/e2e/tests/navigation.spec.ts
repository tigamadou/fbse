import { expect, type Page, test } from '@playwright/test';
import { verifierAccessibilite } from '../outils/accessibilite';
import { ADRESSES_DISPONIBLES, adressesEnEchec } from '../outils/adresses';
import { attendreHydratation } from '../outils/hydratation';

test('le contrôle accepte une adresse servie, en FR et en EN', async ({ request }) => {
  expect(await adressesEnEchec(request, '/')).toEqual([]);
});

test('le contrôle rejette une adresse absente', async ({ request }) => {
  expect(await adressesEnEchec(request, '/adresse-absente')).toEqual([
    '/adresse-absente : 404',
    '/en/adresse-absente : 404',
  ]);
});

test('le contrôle rejette une adresse redirigée', async ({ request }) => {
  expect(await adressesEnEchec(request, '/fr')).toContain('/fr : 308');
});

test('toute adresse disponible répond 200, en FR et en EN', async ({ request }) => {
  const echecs: string[] = [];
  for (const chemin of ADRESSES_DISPONIBLES) echecs.push(...(await adressesEnEchec(request, chemin)));

  expect(echecs).toEqual([]);
});

for (const { adresse, libelle, cible } of [
  { adresse: '/', libelle: 'Actualités', cible: '/actualites' },
  { adresse: '/en', libelle: 'News', cible: '/en/actualites' },
]) {
  test(`Actualités est dans l’en-tête et mène à sa page (${adresse})`, async ({ page }) => {
    await page.goto(adresse);
    const entete = page.getByRole('banner');
    const lien = entete.getByRole('link', { name: libelle });
    // Sous 1280 px, le lien est dans le menu
    const montrerLien = async () => {
      if (page.viewportSize()!.width >= 1280) return;
      const menu = entete.getByRole('button', { name: 'Menu' });
      await attendreHydratation(menu);
      await menu.click();
    };

    await montrerLien();
    await lien.click();
    await expect(page).toHaveURL(cible);

    await montrerLien();
    await expect(lien).toHaveAttribute('aria-current', 'page');
  });
}

/** Ouvre le menu sous 1280 px, où les liens de l'en-tête sont rangés. */
async function montrerNavigation(page: Page): Promise<void> {
  if (page.viewportSize()!.width >= 1280) return;
  const menu = page.getByRole('banner').getByRole('button', { name: 'Menu' });
  await attendreHydratation(menu);
  await menu.click();
}

for (const { adresse, libelle, cible } of [
  { adresse: '/', libelle: 'La Fédération', cible: '/federation' },
  { adresse: '/en', libelle: 'The Federation', cible: '/en/federation' },
]) {
  test(`l’en-tête mène à la présentation (${adresse})`, async ({ page }) => {
    await page.goto(adresse);
    const lien = page.getByRole('banner').getByRole('link', { name: libelle });

    await montrerNavigation(page);
    await lien.click();
    await expect(page).toHaveURL(cible);

    await montrerNavigation(page);
    await expect(lien).toHaveAttribute('aria-current', 'page');
  });
}

for (const chemin of ['/federation/bureau', '/contact']) {
  test(`sur ${chemin}, la rubrique de la fédération est allumée`, async ({ page }) => {
    await page.goto(chemin);
    await montrerNavigation(page);

    await expect(page.getByRole('banner').getByRole('link', { name: 'La Fédération' })).toHaveAttribute(
      'aria-current',
      'true',
    );
  });
}

for (const { prefixe, titre } of [
  { prefixe: '', titre: 'Fédération' },
  { prefixe: '/en', titre: 'Federation' },
]) {
  test(`le pied de page mène à la présentation, au bureau, aux textes et au contact (${prefixe || '/'})`, async ({
    page,
  }) => {
    await page.goto(prefixe || '/');
    const colonne = page.getByRole('contentinfo').getByRole('navigation', { name: titre, exact: true });

    expect(await colonne.getByRole('link').evaluateAll((liens) => liens.map((a) => a.getAttribute('href')))).toEqual(
      ['/federation', '/federation/bureau', '/federation/textes', '/contact'].map((chemin) => `${prefixe}${chemin}`),
    );
  });

  test(`les sept pages s’atteignent depuis la présentation (${prefixe || '/'})`, async ({ page }) => {
    const presentation = `${prefixe}/federation`;
    const titrePrincipal = page.getByRole('heading', { level: 1 });
    await page.goto(presentation);

    for (const chemin of ['/federation/bureau', '/federation/textes', '/selections', '/partenaires', '/contact']) {
      await page.locator(`main a[href="${prefixe}${chemin}"]`).first().click();
      await expect(page).toHaveURL(`${prefixe}${chemin}`);
      await expect(titrePrincipal).toBeVisible();
      await page.goBack();
      await expect(page).toHaveURL(presentation);
    }

    await page.locator(`main a[href="${prefixe}/selections"]`).first().click();
    await expect(page).toHaveURL(`${prefixe}/selections`);
    await page.locator(`main a[href^="${prefixe}/selections/"]`).first().click();
    await expect(page).toHaveURL(new RegExp(`${prefixe}/selections/[a-z0-9-]+$`));
    await expect(titrePrincipal).toBeVisible();
  });
}

test('« Devenir partenaire » préremplit le contact', async ({ page }) => {
  await page.goto('/partenaires');

  await page.locator('main a[href="/contact?objet=partenariat"]').click();

  await expect(page).toHaveURL('/contact?objet=partenariat');
  await expect(page.locator('select[name="objet"]')).toHaveValue('partenariat');
});

const SEPT_PAGES = [
  { chemin: '/federation', nom: 'presentation' },
  { chemin: '/federation/bureau', nom: 'bureau' },
  { chemin: '/federation/textes', nom: 'textes' },
  { chemin: '/selections', nom: 'selections' },
  { chemin: '/selections/tekken-8-open', nom: 'selection' },
  { chemin: '/partenaires', nom: 'partenaires' },
  { chemin: '/contact', nom: 'contact' },
];

/** Fait venir chaque image différée à l'écran : sans cela, la capture de la page entière la montrerait vide. */
async function montrerImages(page: Page): Promise<void> {
  for (const image of await page.locator('img:visible').all()) {
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate((e: HTMLImageElement) => e.naturalWidth)).toBeGreaterThan(0);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
}

for (const { chemin, nom } of SEPT_PAGES) {
  for (const { adresse, langue } of [
    { adresse: chemin, langue: 'fr' },
    { adresse: `/en${chemin}`, langue: 'en' },
  ]) {
    test(`${adresse} : servie, accessible, sans débordement`, async ({ page }, info) => {
      const reponse = await page.goto(adresse);

      expect(reponse?.status()).toBe(200);
      await expect(page.locator('html')).toHaveAttribute('lang', langue);
      await expect(page.locator('h1')).toHaveCount(1);
      await verifierAccessibilite(page);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth),
      ).toBe(0);
      await montrerImages(page);
      await page.screenshot({
        path: `resultats/captures/federation-${nom}-${langue}-${info.project.name}.png`,
        fullPage: true,
      });
    });
  }
}

const LEGALES = ['/mentions-legales', '/cgu', '/confidentialite', '/protection-des-mineurs'];

for (const { prefixe, titre } of [
  { prefixe: '', titre: 'Légal' },
  { prefixe: '/en', titre: 'Legal' },
]) {
  test(`le pied de page mène aux quatre pages légales (${prefixe || '/'})`, async ({ page }) => {
    const accueil = prefixe || '/';
    await page.goto(accueil);
    const colonne = page.getByRole('contentinfo').getByRole('navigation', { name: titre, exact: true });
    const adresses = LEGALES.map((chemin) => `${prefixe}${chemin}`);

    expect(await colonne.getByRole('link').evaluateAll((liens) => liens.map((a) => a.getAttribute('href')))).toEqual(
      adresses,
    );
    for (const adresse of adresses) {
      await colonne.locator(`a[href="${adresse}"]`).click();
      await expect(page).toHaveURL(adresse);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await page.goBack();
      await expect(page).toHaveURL(accueil);
    }
  });

  test(`le sélecteur mène d’un document à l’autre (${prefixe || '/'})`, async ({ page }) => {
    await page.goto(`${prefixe}/mentions-legales`);
    const selecteur = page.locator('main .c-category-filter');

    for (const chemin of [...LEGALES.slice(1), LEGALES[0]]) {
      await selecteur.locator(`a[href="${prefixe}${chemin}"]`).click();
      await expect(page).toHaveURL(`${prefixe}${chemin}`);
      await expect(selecteur.locator('a[aria-current="true"]')).toHaveAttribute('href', `${prefixe}${chemin}`);
    }
  });
}

for (const { prefixe, libelle, colonne } of [
  { prefixe: '', libelle: 'Jeux', colonne: 'Base' },
  { prefixe: '/en', libelle: 'Games', colonne: 'Directory' },
]) {
  test(`l’en-tête mène aux jeux, puis la rubrique reste allumée sur un jeu (${prefixe || '/'})`, async ({ page }) => {
    await page.goto(prefixe || '/');
    const lien = page.getByRole('banner').getByRole('link', { name: libelle, exact: true });

    await montrerNavigation(page);
    await lien.click();
    await expect(page).toHaveURL(`${prefixe}/jeux`);
    await montrerNavigation(page);
    await expect(lien).toHaveAttribute('aria-current', 'page');

    await page.goto(`${prefixe}/jeux/tekken-8`);
    await montrerNavigation(page);
    await expect(lien).toHaveAttribute('aria-current', 'true');
  });

  test(`le pied de page « Base » porte les six pages de la base (${prefixe || '/'})`, async ({ page }) => {
    await page.goto(prefixe || '/');
    const liens = page
      .getByRole('contentinfo')
      .getByRole('navigation', { name: colonne, exact: true })
      .getByRole('link');

    expect(await liens.evaluateAll((tous) => tous.map((a) => a.getAttribute('href')))).toEqual(
      ['/joueurs', '/teams', '/lieux', '/communautes', '/jeux', '/associations'].map((chemin) => `${prefixe}${chemin}`),
    );
    await page.getByRole('contentinfo').locator(`a[href="${prefixe}/jeux"]`).click();
    await expect(page).toHaveURL(`${prefixe}/jeux`);
  });
}

// Sept rubriques : les libellés anglais sont les plus longs, à leur seuil comme autour
for (const chemin of ['/jeux', '/en/jeux', '/en/communautes', '/en/tournois']) {
  test(`sur ${chemin}, l’en-tête tient sur une ligne autour de son seuil`, async ({ page }) => {
    test.skip(page.viewportSize()!.width !== 1024, 'largeurs imposées : une fois suffit');
    await page.goto(chemin);
    const entete = page.getByRole('banner');
    const barre = entete.locator('.c-site-header__barre');

    for (const width of [1024, 1279, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      const large = width >= 1280;

      expect(
        await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth),
        `à ${width}`,
      ).toBe(0);
      expect((await barre.boundingBox())!.height, `à ${width}`).toBe(large ? 72 : 56);
      await expect(entete.getByRole('button', { name: 'Menu' })).toBeVisible({ visible: !large });
      const rubriques = entete.locator('.c-site-header__nav a');
      await expect(rubriques).toHaveCount(7);
      if (!large) continue;
      const hauteurs = await rubriques.evaluateAll((a) => a.map((e) => Math.round(e.getBoundingClientRect().y)));
      expect(new Set(hauteurs).size).toBe(1);
      const nav = (await entete.locator('.c-site-header__nav').boundingBox())!;
      const actions = (await entete.locator('.c-site-header__actions').boundingBox())!;
      expect(nav.x + nav.width, `à ${width}`).toBeLessThanOrEqual(actions.x);
      // La dernière rubrique reste entière, hors des actions
      const derniere = (await rubriques.last().boundingBox())!;
      expect(derniere.x + derniere.width, `à ${width}`).toBeLessThanOrEqual(actions.x);
    }
  });
}

for (const { prefixe, libelle, rubrique, fiche } of [
  { prefixe: '', libelle: 'Joueurs', rubrique: 'joueurs', fiche: 'kpakpato' },
  { prefixe: '/en', libelle: 'Players', rubrique: 'joueurs', fiche: 'kpakpato' },
  { prefixe: '', libelle: 'Teams', rubrique: 'teams', fiche: 'cotonou-titans' },
  { prefixe: '/en', libelle: 'Teams', rubrique: 'teams', fiche: 'cotonou-titans' },
  { prefixe: '', libelle: 'Communautés', rubrique: 'communautes', fiche: 'tekken-cotonou' },
  { prefixe: '/en', libelle: 'Communities', rubrique: 'communautes', fiche: 'tekken-cotonou' },
]) {
  test(`l’en-tête mène à ${prefixe}/${rubrique}, puis la rubrique reste allumée sur une fiche`, async ({ page }) => {
    await page.goto(prefixe || '/');
    const lien = page.getByRole('banner').getByRole('link', { name: libelle, exact: true });

    await montrerNavigation(page);
    await lien.click();
    await expect(page).toHaveURL(`${prefixe}/${rubrique}`);
    await montrerNavigation(page);
    await expect(lien).toHaveAttribute('aria-current', 'page');

    await page.goto(`${prefixe}/${rubrique}/${fiche}`);
    await montrerNavigation(page);
    await expect(lien).toHaveAttribute('aria-current', 'true');
  });
}

for (const { prefixe, nom } of [
  { prefixe: '', nom: 'Compétitions' },
  { prefixe: '/en', nom: 'Competitions' },
]) {
  test(`l’en-tête mène aux tournois, la rubrique reste allumée sur une fiche et le calendrier (${prefixe || '/'})`, async ({
    page,
  }) => {
    await page.goto(prefixe || '/');
    const lien = page.getByRole('banner').getByRole('link', { name: nom, exact: true });
    const pied = page.getByRole('contentinfo').getByRole('navigation', { name: nom, exact: true });
    expect(await pied.getByRole('link').evaluateAll((tous) => tous.map((a) => a.getAttribute('href')))).toEqual(
      ['/tournois', '/calendrier'].map((chemin) => `${prefixe}${chemin}`),
    );

    await montrerNavigation(page);
    await lien.click();
    await expect(page).toHaveURL(`${prefixe}/tournois`);
    await montrerNavigation(page);
    await expect(lien).toHaveAttribute('aria-current', 'page');

    for (const chemin of ['/tournois/open-national-tekken-8-etape-3', '/calendrier']) {
      await page.goto(`${prefixe}${chemin}`);
      await montrerNavigation(page);
      await expect(lien, chemin).toHaveAttribute('aria-current', 'true');
    }
  });
}
