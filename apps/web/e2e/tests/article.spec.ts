// Page d'un article, avec les données de « make e2e-fixtures » (apps/api/apps/actualites/demo.py).
import { expect, type Locator, type Page, test } from '@playwright/test';
import { verifierAccessibilite } from '../outils/accessibilite';
import { attendreHydratation } from '../outils/hydratation';
import { zonesTropPetites } from '../outils/zone-tactile';

const COMPLET = 'la-selection-tekken-devoilee-pour-les-championnats-dafrique';
const CODE = 'sel-tk';
const TITRE = "La sélection Tekken dévoilée pour les Championnats d'Afrique";
const NON_TRADUIT = 'ligue-du-littoral-la-sixieme-journee-en-resume';
const SANS_PHOTO = 'girls-level-up-lance-un-tournoi-feminin-mensuel';
const ABSENTS = [
  { cas: 'inconnu', slug: 'article-qui-n-existe-pas', statut: 404, titre: 'Cette page n’existe pas ou a été déplacée' },
  {
    cas: 'brouillon',
    slug: 'projet-de-calendrier-2027',
    statut: 404,
    titre: 'Cette page n’existe pas ou a été déplacée',
  },
  {
    cas: 'daté dans le futur',
    slug: 'finale-nationale-le-programme',
    statut: 404,
    titre: 'Cette page n’existe pas ou a été déplacée',
  },
  { cas: 'retiré', slug: 'ancien-appel-aux-benevoles', statut: 410, titre: "Ce contenu n'existe plus" },
];

const adresse = (slug = COMPLET) => `/actualites/${slug}`;
const large = (page: Page) => page.viewportSize()!.width >= 1280;
const boite = async (cible: Locator) => (await cible.boundingBox())!;
const partage = (page: Page) => page.locator('.p-article__partage');
const declencheur = (page: Page) => partage(page).locator('.c-share-panel__declencheur');
const tournoi = (page: Page) => page.locator('.p-article__tournoi');
const debordement = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
/** Le badge de développement de Next, fixe en bas de fenêtre, recouvrirait la barre. */
const sansBadge = (page: Page) => page.addStyleTag({ content: 'nextjs-portal { display: none }' });

for (const { prefixe, langue } of [
  { prefixe: '', langue: 'fr' },
  { prefixe: '/en', langue: 'en' },
]) {
  test(`l’article complet en ${langue} : 200, accessible, sans débordement`, async ({ page }, info) => {
    const reponse = await page.goto(`${prefixe}${adresse()}`);

    expect(reponse?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', langue);
    await expect(page.locator('h1')).toBeVisible();
    await verifierAccessibilite(page);
    expect(await debordement(page)).toBe(0);
    await page.screenshot({
      path: `resultats/captures/article-${langue}-${info.project.name}.png`,
      fullPage: true,
      style: 'nextjs-portal { display: none }',
    });
  });
}

test('tous les blocs de 30a sont là', async ({ page, request }) => {
  await page.goto(adresse());
  const corps = page.locator('.c-article-body');

  await expect(page.locator('h1')).toHaveText(TITRE);
  await expect(page.locator('.p-article__chapo')).toBeVisible();
  await expect(page.locator('.p-article__signature')).toBeVisible();
  await expect(page.locator('.p-article__figure img')).toBeVisible();
  await expect(page.locator('.p-article__figure figcaption')).toContainText('© FBSE');
  for (const selecteur of ['h2', 'h3', 'blockquote', 'ul', 'table', '.c-article-body__image img']) {
    await expect(corps.locator(selecteur).first(), selecteur).toBeVisible();
  }
  await expect(tournoi(page)).toContainText('Tournoi lié');
  await expect(tournoi(page)).toContainText('Open National Tekken 8');
  const lien = page.locator('a.p-article__tournoi');
  await expect(lien).toHaveCount(1);
  await expect(lien).toContainText('Voir');
  const href = (await lien.getAttribute('href'))!;
  expect(href).toMatch(/^\/tournois\/[a-z0-9-]+$/);
  expect((await request.get(href, { maxRedirects: 0 })).status(), href).toBe(200);
  await expect(page.locator('.p-article__lies .c-news-card')).toHaveCount(3);
});

test('mise en page : ordre et photo selon la largeur', async ({ page }) => {
  await page.goto(adresse());
  const largeur = page.viewportSize()!.width;
  const haut = async (selecteur: string) => (await boite(page.locator(selecteur))).y;
  const photo = await boite(page.locator('.p-article__figure img'));
  const fil = page.locator('.p-article .c-breadcrumb');

  if (largeur < 768) {
    await expect(fil).toBeHidden();
    await expect(page.locator('.p-article__court')).toBeVisible();
    await expect(page.locator('.p-article__auteur')).toBeHidden();
    expect(await haut('.p-article__signature')).toBeLessThan(await haut('.p-article__figure'));
    expect(await haut('.p-article__figure')).toBeLessThan(await haut('.p-article__chapo'));
    expect(photo.width).toBeCloseTo(largeur, 0);
    expect(photo.width / photo.height).toBeCloseTo(16 / 10, 1);
  } else {
    await expect(fil).toBeVisible();
    // Contenu limité à 1440 px : le fil d'Ariane commence où commencent les articles liés
    expect((await boite(fil)).x).toBeCloseTo((await boite(page.locator('.p-article__lies'))).x, 0);
    await expect(page.locator('.p-article__auteur')).toBeVisible();
    expect(await haut('.p-article__chapo')).toBeLessThan(await haut('.p-article__signature'));
    expect(await haut('.p-article__signature')).toBeLessThan(await haut('.p-article__figure'));
    expect(photo.width).toBeLessThanOrEqual(1200);
    expect(photo.width / photo.height).toBeCloseTo(21 / 9, 1);
    expect((await boite(page.locator('.c-article-body'))).width).toBeLessThanOrEqual(680);
  }
  const colonnes = await page
    .locator('.p-article__lies .c-news-card')
    .evaluateAll((cartes) => new Set(cartes.map((c) => Math.round(c.getBoundingClientRect().x))).size);
  expect(colonnes).toBe(largeur < 768 ? 1 : 3);
});

test('à 375 px, le tableau défile dans son cadre, pas la page', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(adresse());
  const cadre = page.locator('.c-article-body__cadre');

  expect(await cadre.evaluate((e) => e.scrollWidth > e.clientWidth)).toBe(true);
  expect(await debordement(page)).toBe(0);
});

test('un seul dialogue, ouvert par le déclencheur à toutes les largeurs', async ({ page }) => {
  await page.goto(adresse());
  await attendreHydratation(declencheur(page));
  await expect(page.locator('dialog')).toHaveCount(1);
  await expect(page.locator('.c-qr')).toHaveCount(1);
  const dialogue = page.getByRole('dialog', { name: "Partager l'article" });

  // De part et d'autre du point de rupture, comme à la rotation d'une tablette
  for (const largeur of [page.viewportSize()!.width, 1279, 1280]) {
    await page.setViewportSize({ width: largeur, height: 800 });
    await expect(declencheur(page).locator('.c-share-panel__options')).toBeVisible({ visible: largeur < 1280 });
    await expect(declencheur(page).locator('.c-share-panel__qr-icone')).toBeVisible({ visible: largeur >= 1280 });
    await declencheur(page).click();
    await expect(dialogue).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialogue).toBeHidden();
    await expect(declencheur(page)).toBeFocused();
  }
});

test('à partir de 1280 px, les cinq canaux suivent la lecture, à gauche du corps', async ({ page }) => {
  test.skip(!large(page), 'colonne à partir de 1280 px');
  await page.goto(adresse());

  await page.locator('.c-article-body__image').scrollIntoViewIfNeeded();

  const canaux = page.locator('.p-article__canal');
  await expect(canaux).toHaveCount(5);
  for (const canal of await canaux.all()) await expect(canal).toBeInViewport({ ratio: 1 });
  const colonne = await boite(page.locator('.p-article__partage-contenu'));
  expect(colonne.x + colonne.width).toBeLessThanOrEqual((await boite(page.locator('.c-article-body'))).x);
  expect(colonne.y).toBeCloseTo(24, 0);
});

test('sous 1280 px, la barre reste en bas de l’écran pendant la lecture', async ({ page }) => {
  test.skip(large(page), 'barre sous 1280 px');
  await page.goto(adresse());
  const hauteur = page.viewportSize()!.height;
  const enBas = async () => {
    const barre = await boite(partage(page));
    return Math.round(barre.y + barre.height);
  };

  expect(await enBas()).toBe(hauteur);
  await page.locator('.c-article-body__intertitre').first().scrollIntoViewIfNeeded();
  expect(await enBas()).toBe(hauteur);
  await expect(partage(page).getByRole('link', { name: 'Partager sur WhatsApp' })).toBeVisible();
  await expect(page.locator('.p-article__canal:visible')).toHaveCount(1);
});

test('sous 1280 px, la barre ne cache rien', async ({ page }) => {
  test.skip(large(page), 'barre sous 1280 px');
  await page.goto(adresse());
  await sansBadge(page);
  const croise = async (cible: Locator) => {
    const [barre, autre] = [await boite(partage(page)), await boite(cible)];
    return barre.y < autre.y + autre.height && autre.y < barre.y + barre.height;
  };

  await tournoi(page).evaluate((e) => e.scrollIntoView({ block: 'end' }));
  const bas = await boite(tournoi(page));
  expect(bas.y + bas.height).toBeLessThanOrEqual((await boite(partage(page))).y);

  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  expect(await croise(page.locator('.p-article__lies'))).toBe(false);
  expect(await croise(page.getByRole('contentinfo'))).toBe(false);

  // Au clavier, depuis le haut : le cadre du tableau et le lien du corps restent découverts
  await page.evaluate(() => window.scrollTo(0, 0));
  const cibles = page.locator('.c-article-body a, .c-article-body__cadre');
  const attendues = await cibles.count();
  expect(attendues).toBeGreaterThanOrEqual(2);
  let atteintes = 0;
  for (let i = 0; i < 40 && atteintes < attendues; i += 1) {
    await page.keyboard.press('Tab');
    const decouverte = await page.evaluate(() => {
      const actif = document.activeElement!;
      if (!actif.closest('.c-article-body')) return null;
      const { x, y, width, height } = actif.getClientRects()[0]!;
      const barre = document.querySelector('.p-article__partage')!.getBoundingClientRect();
      // Le centre de la cible, ou de sa partie visible quand elle est plus haute que l'écran
      const cy = Math.min(y + height / 2, barre.y - 2);
      return (
        actif.contains(document.elementFromPoint(x + width / 2, cy)) && (height > barre.y || y + height <= barre.y)
      );
    });
    if (decouverte === null) continue;
    expect(decouverte).toBe(true);
    atteintes += 1;
  }
  expect(atteintes).toBe(attendues);
});

test('zones tactiles des canaux et du déclencheur', async ({ page }) => {
  await page.goto(adresse());
  await sansBadge(page);
  const cibles = await page.locator('.p-article__canal:visible').all();

  expect(cibles).toHaveLength(large(page) ? 5 : 1);
  expect(await zonesTropPetites([...cibles, declencheur(page)])).toEqual([]);
});

test('article non traduit sous /en : mention, lang="fr" et page en anglais', async ({ page }) => {
  await page.goto(`/en${adresse(NON_TRADUIT)}`);

  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('.c-lang-notice')).toHaveText('Available in French only');
  await expect(page.locator('.p-article__titre-bloc [lang="fr"] h1')).toBeVisible();
  await expect(page.locator('.p-article__chapo')).toHaveAttribute('lang', 'fr');
  await expect(page.locator('.p-article__corps > [lang="fr"] .c-article-body')).toBeVisible();
  await verifierAccessibilite(page);
});

test('le lien court mène à l’article', async ({ page }) => {
  await page.goto(`/a/${CODE}`);

  await expect(page).toHaveURL(adresse());
  await expect(page.locator('h1')).toHaveText(TITRE);
});

for (const { cas, slug, statut } of ABSENTS) {
  test(`slug ${cas} : ${statut}`, async ({ request }) => {
    expect((await request.get(adresse(slug))).status()).toBe(statut);
  });
}

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  for (const { cas, slug, statut, titre } of ABSENTS) {
    test(`slug ${cas} : titre et en-tête visibles`, async ({ page }) => {
      const reponse = await page.goto(adresse(slug));

      expect(reponse?.status()).toBe(statut);
      await expect(page.getByRole('heading', { level: 1, name: titre })).toBeVisible();
      await expect(page.getByRole('banner')).toBeVisible();
    });
  }

  test('l’article, ses canaux et le lien du QR', async ({ page }) => {
    await page.goto(adresse());

    await expect(page.locator('h1')).toHaveText(TITRE);
    await expect(page.locator('.c-article-body')).toBeVisible();
    await expect(partage(page).getByRole('link', { name: 'Partager sur WhatsApp' })).toBeVisible();
    await declencheur(page).click();
    await expect(page).toHaveURL(`/qr/a/${CODE}`);
  });
});

for (const agent of ['WhatsApp/2.23.20.0', 'facebookexternalhit/1.1', 'Twitterbot/1.0']) {
  test(`balises d’aperçu dans <head> pour ${agent}`, async ({ request }) => {
    const reponse = await request.get(adresse(), { headers: { 'User-Agent': agent } });
    const tete = (await reponse.text()).split('</head>')[0]!;
    const balise = (nom: string) => new RegExp(`<meta (?:property|name)="${nom}" content="([^"]*)"`).exec(tete)?.[1];

    expect(balise('og:title')).toContain('Tekken');
    expect(balise('og:description')).toContain('Quatre titulaires');
    expect(balise('og:image')).toMatch(/^https?:\/\//);
    expect(balise('og:image:width')).toBe('1200');
    expect(balise('twitter:card')).toBe('summary_large_image');
  });
}

for (const { cas, slug } of [
  { cas: 'avec photo', slug: COMPLET },
  { cas: 'sans photo', slug: SANS_PHOTO },
]) {
  test(`image d’aperçu ${cas} : un JPEG de 1200 × 630`, async ({ page, request }) => {
    await page.goto(adresse(slug));
    const image = await page.locator('meta[property="og:image"]').getAttribute('content');
    // « localhost » de SITE_URL ne désigne pas le site dans le conteneur : seul le chemin compte
    const { pathname } = new URL(image!);
    expect(pathname === '/partage/defaut.jpg').toBe(slug === SANS_PHOTO);

    const reponse = await request.get(pathname);
    expect(reponse.status()).toBe(200);
    expect(reponse.headers()['content-type']).toBe('image/jpeg');
    const taille = await page.evaluate(async (chemin) => {
      const chargee = new Image();
      chargee.src = chemin;
      await chargee.decode();
      return [chargee.naturalWidth, chargee.naturalHeight];
    }, pathname);
    expect(taille).toEqual([1200, 630]);
  });
}

for (const prefixe of ['', '/en']) {
  test(`aucun lien de l’article${prefixe && ' en anglais'} ne mène ailleurs qu’en 200`, async ({ page, request }) => {
    await page.goto(`${prefixe}${adresse()}`);
    const liens = await page
      .locator('a[href]')
      .evaluateAll((ancres) =>
        (ancres as HTMLAnchorElement[])
          .filter((a) => a.origin === location.origin && !a.getAttribute('href')!.startsWith('#'))
          .map((a) => a.pathname + a.search),
      );

    // La page plein écran du QR et ses téléchargements, compris
    expect(liens).toContain(`${prefixe}/qr/a/${CODE}`);
    for (const lien of new Set(liens)) expect((await request.get(lien, { maxRedirects: 0 })).status(), lien).toBe(200);
  });
}
