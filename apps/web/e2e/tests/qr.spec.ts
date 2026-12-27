import { expect, type Locator, type Page, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { prepareZXingModule, readBarcodes } from 'zxing-wasm/reader';
import { verifierAccessibilite } from '../outils/accessibilite';

// Par défaut, la bibliothèque télécharge son wasm d'un CDN
const wasm = createRequire(import.meta.url).resolve('zxing-wasm/reader/zxing_reader.wasm');
prepareZXingModule({ overrides: { wasmBinary: new Uint8Array(readFileSync(wasm)).buffer } });

// Le badge de développement de Next, fixe en bas de fenêtre, peut recouvrir un QR photographié
const SANS_BADGE = 'nextjs-portal { display: none }';

async function lireOctets(png: Uint8Array): Promise<string> {
  const [resultat] = await readBarcodes(png, { formats: ['QRCode'], tryHarder: true });
  return resultat?.text ?? '';
}

const lireImage = async (cible: Locator) => lireOctets(await cible.screenshot({ style: SANS_BADGE }));

/** Pixels qui dépassent de la fenêtre, en largeur ou en hauteur. */
const depassement = (page: Page, total: 'scrollWidth' | 'scrollHeight', visible: 'clientWidth' | 'clientHeight') =>
  page.evaluate(([t, v]) => document.documentElement[t] - document.documentElement[v], [total, visible] as const);

test.describe('téléchargements', () => {
  for (const [extension, type] of [
    ['svg', 'image/svg+xml; charset=utf-8'],
    ['png', 'image/png'],
  ] as const) {
    test(`le fichier ${extension} d’un lien publié`, async ({ request }) => {
      const reponse = await request.get(`/qr/d/otk3.${extension}`, { maxRedirects: 0 });

      expect(reponse.status()).toBe(200);
      expect(reponse.headers()['content-type']).toBe(type);
      expect(reponse.headers()['content-disposition']).toBe(`attachment; filename="fbse-d-otk3.${extension}"`);
    });
  }

  test('inconnu, non publié, mal formé ou supprimé : aucun fichier', async ({ request }) => {
    for (const [adresse, statut] of [
      ['/qr/d/inconnu.svg', 404],
      ['/qr/d/prive.svg', 404],
      ['/qr/d/prive.png', 404],
      ['/qr/d/otk3.gif', 404],
      ['/qr/d/retire.svg', 410],
      ['/qr/d/retire.png', 410],
    ] as const) {
      const reponse = await request.get(adresse, { maxRedirects: 0 });

      expect(reponse.status(), adresse).toBe(statut);
      expect(reponse.headers()['content-disposition'], adresse).toBeUndefined();
      expect(await reponse.text(), adresse).not.toContain('<svg');
    }
  });

  for (const [extension, type] of [
    ['svg', 'image/svg+xml; charset=utf-8'],
    ['png', 'image/png'],
  ] as const) {
    test(`le fichier ${extension} d’un service publié`, async ({ request }) => {
      const reponse = await request.get(`/qr/d/otk3/wa.${extension}`, { maxRedirects: 0 });

      expect(reponse.status()).toBe(200);
      expect(reponse.headers()['content-type']).toBe(type);
      expect(reponse.headers()['content-disposition']).toBe(`attachment; filename="fbse-d-otk3-wa.${extension}"`);
    });
  }

  test('service inconnu, lien non publié ou supprimé : aucun fichier', async ({ request }) => {
    for (const [adresse, statut] of [
      ['/qr/d/otk3/zz.svg', 404],
      ['/qr/d/prive/wa.svg', 404],
      ['/qr/d/retire/wa.png', 410],
    ] as const) {
      const reponse = await request.get(adresse, { maxRedirects: 0 });

      expect(reponse.status(), adresse).toBe(statut);
      expect(reponse.headers()['content-disposition'], adresse).toBeUndefined();
      expect(await reponse.text(), adresse).not.toContain('<svg');
    }
  });

  // La modale d'une communauté montre ce fichier dans une image, malgré « Content-Disposition »
  test('le SVG d’un service s’affiche dans une image', async ({ page }) => {
    await page.goto('/qr/d/otk3');

    const largeur = await page.evaluate(async () => {
      const image = new Image();
      image.src = '/qr/d/otk3/wa.svg';
      await image.decode();
      return image.naturalWidth;
    });

    expect(largeur).toBeGreaterThan(0);
  });
});

test.describe('plein écran', () => {
  const PAGE = '/qr/d/otk3';
  const NOM = 'Open National Tekken 8 — Étape 3';

  test('affiche le contenu en FR et EN, sans erreur ni débordement', async ({ page }, info) => {
    for (const [prefixe, langue, nom] of [
      ['', 'fr', NOM],
      ['/en', 'en', 'Open National Tekken 8 — Stage 3'],
    ] as const) {
      const reponse = await page.goto(`${prefixe}${PAGE}`);

      expect(reponse?.status()).toBe(200);
      await expect(page.locator('html')).toHaveAttribute('lang', langue);
      await expect(page.getByRole('heading', { level: 1, name: nom })).toBeVisible();
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
      await verifierAccessibilite(page);
      expect(await depassement(page, 'scrollWidth', 'clientWidth')).toBe(0);
      await page.screenshot({
        path: `resultats/captures/qr-plein-ecran-${langue}-${info.project.name}.png`,
        fullPage: true,
        style: SANS_BADGE,
      });
    }
  });

  test('taille du QR : 320 px en portrait, 60 % de la hauteur en paysage et sur grand écran', async ({ page }) => {
    await page.goto(PAGE);
    const vue = page.viewportSize()!;
    const qr = page.locator('.c-qr');

    if (vue.width < 1024) {
      expect((await qr.boundingBox())!.width).toBeCloseTo(320, 0);
    } else {
      expect(Math.abs((await qr.boundingBox())!.height - 0.6 * vue.height)).toBeLessThanOrEqual(2);
      expect(await depassement(page, 'scrollHeight', 'clientHeight')).toBe(0);
    }

    if (vue.width === 375) {
      await page.setViewportSize({ width: 812, height: 375 });
      await expect.poll(async () => Math.abs((await qr.boundingBox())!.height - 225)).toBeLessThanOrEqual(2);
    }
  });

  test('paysage très bas : le QR garde au moins 120 px et se lit', async ({ page }, info) => {
    // Sous et au-dessus de « lg » : deux règles distinctes fixent la largeur
    for (const largeur of [640, 1280]) {
      await page.setViewportSize({ width: largeur, height: 180 });
      await page.goto(PAGE);
      const qr = page.locator('.c-qr');

      const { width, height } = (await qr.boundingBox())!;
      expect(Math.min(width, height), `${largeur} px de large`).toBeGreaterThanOrEqual(120);
      expect(await depassement(page, 'scrollWidth', 'clientWidth')).toBe(0);
      expect(await lireImage(qr)).toMatch(/\/d\/otk3$/);
      await page.screenshot({
        path: `resultats/captures/qr-paysage-bas-${largeur}-${info.project.name}.png`,
        fullPage: true,
        style: SANS_BADGE,
      });
    }
  });

  test('le QR affiché se lit et son chemin ouvre la bonne page', async ({ page, request }) => {
    await page.goto(PAGE);

    const texte = await lireImage(page.locator('.c-qr'));
    // Un QR imprimé ne se corrige plus : son hôte doit être celui du site, tel que la page le déclare
    const canonique = (await page.locator('link[rel="canonical"]').getAttribute('href'))!;
    expect(new URL(texte).origin).toBe(new URL(canonique).origin);
    expect(new URL(texte).pathname).toBe('/d/otk3');

    // Le port local n'est pas joignable depuis le conteneur : seul le chemin lu est suivi, sur le même site
    const reponse = await request.get(new URL(texte).pathname, { maxRedirects: 0 });
    expect(reponse.status()).toBe(302);
    const cible = new URL(reponse.headers()['location']!, page.url()).pathname;
    const fermer = page.getByRole('link', { name: 'Fermer' });
    await expect(fermer).toHaveAttribute('href', cible);
    await fermer.click();
    await expect(page).toHaveURL(/\/demo\/composants$/);
  });

  test('« Fermer » offre au moins 44 px sur 44 au doigt', async ({ page }) => {
    await page.goto(PAGE);
    const boite = (await page.getByRole('link', { name: 'Fermer' }).boundingBox())!;

    expect(boite.width).toBeGreaterThanOrEqual(44);
    expect(boite.height).toBeGreaterThanOrEqual(44);
  });

  test('les fichiers téléchargés se lisent', async ({ page, request }) => {
    await page.goto(PAGE);
    const affiche = await lireImage(page.locator('.c-qr'));

    const png = await request.get('/qr/d/otk3.png');
    expect(await lireOctets(await png.body())).toBe(affiche);

    const svg = await (await request.get('/qr/d/otk3.svg')).body();
    await page.setContent(
      `<img width="320" height="320" alt="" src="data:image/svg+xml;base64,${svg.toString('base64')}">`,
    );
    expect(await lireImage(page.locator('img'))).toBe(affiche);
  });

  test('inconnu et non publié finissent en 404, supprimé en 410', async ({ page }) => {
    for (const code of ['inconnu', 'prive']) {
      const reponse = await page.goto(`/qr/d/${code}`);

      expect(reponse?.status()).toBe(404);
      expect(new URL(page.url()).pathname).toBe(`/d/${code}`);
      await expect(page.locator('body')).not.toContainText('Open National');
    }

    const reponse = await page.goto('/qr/d/retire');
    expect(reponse?.status()).toBe(410);
    await expect(page.getByRole('heading', { level: 1, name: "Ce contenu n'existe plus" })).toBeVisible();
    await expect(page.locator('body')).not.toContainText('Open National');
  });

  test.describe('sans JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('le nom, le QR et le lien sont là', async ({ page }) => {
      await page.goto(PAGE);

      await expect(page.getByRole('heading', { level: 1, name: NOM })).toBeVisible();
      expect(await lireImage(page.locator('.c-qr'))).toMatch(/\/d\/otk3$/);
    });
  });
});

test.describe('plein écran d’un service', () => {
  const PAGE = '/qr/d/otk3/wa';

  test('le plein écran d’un service, en FR et en EN', async ({ page, request }, info) => {
    for (const [prefixe, langue, nom, invitation] of [
      ['', 'fr', 'Open National Tekken 8 — Étape 3', 'Scannez pour rejoindre la communauté'],
      ['/en', 'en', 'Open National Tekken 8 — Stage 3', 'Scan to join the community'],
    ] as const) {
      const reponse = await page.goto(`${prefixe}${PAGE}`);

      expect(reponse?.status()).toBe(200);
      await expect(page.locator('html')).toHaveAttribute('lang', langue);
      await expect(page.getByRole('heading', { level: 1, name: nom })).toBeVisible();
      await expect(page.getByText('WhatsApp', { exact: true })).toBeVisible();
      await expect(page.getByText(invitation)).toBeVisible();
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
      await verifierAccessibilite(page);
      expect(await depassement(page, 'scrollWidth', 'clientWidth')).toBe(0);
      await page.screenshot({
        path: `resultats/captures/qr-service-${langue}-${info.project.name}.png`,
        fullPage: true,
        style: SANS_BADGE,
      });
    }

    const { pathname } = new URL(await lireImage(page.locator('.c-qr')));
    expect(pathname).toBe('/d/otk3/wa');
    // La redirection sort du site : elle est lue, jamais suivie
    const redirection = await request.get(pathname, { maxRedirects: 0 });
    expect(redirection.status()).toBe(302);
    expect(redirection.headers()['location']).toMatch(/^https:\/\//);
  });

  test('un service inconnu finit en 404, à l’adresse courte', async ({ page }) => {
    const reponse = await page.goto('/qr/d/otk3/zz');

    expect(reponse?.status()).toBe(404);
    expect(new URL(page.url()).pathname).toBe('/d/otk3/zz');
    await expect(page.locator('body')).not.toContainText('Open National');
  });
});

// Le plein écran d'un profil (3c) et d'une team
for (const { prefixe, langue, fr, en, nom } of [
  {
    prefixe: 'j',
    langue: 'joueur',
    nom: 'Kpakpato',
    fr: ['Profil joueur · Littoral', 'Scannez pour voir ce profil'],
    en: ['Player profile · Littoral', 'Scan to view this profile'],
  },
  {
    prefixe: 'e',
    langue: 'team',
    nom: 'Cotonou Titans',
    fr: ['Scannez pour voir la team'],
    en: ['Scan to view the team'],
  },
] as const) {
  const code = prefixe === 'j' ? 'kpakpato' : 'ctn';

  test(`le plein écran d’un lien « ${prefixe} » (${langue}), son QR et ses fichiers`, async ({
    page,
    request,
  }, info) => {
    for (const [chemin, locale, textes, fermer] of [
      ['', 'fr', fr, 'Fermer'],
      ['/en', 'en', en, 'Close'],
    ] as const) {
      const reponse = await page.goto(`${chemin}/qr/${prefixe}/${code}`);

      expect(reponse?.status()).toBe(200);
      await expect(page.locator('html')).toHaveAttribute('lang', locale);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(nom);
      for (const texte of textes) await expect(page.getByText(texte)).toBeVisible();
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
      await expect(page.getByRole('link', { name: fermer })).toBeVisible();
      await verifierAccessibilite(page);
      expect(await depassement(page, 'scrollWidth', 'clientWidth')).toBe(0);
      await page.screenshot({
        path: `resultats/captures/qr-${langue}-${locale}-${info.project.name}.png`,
        fullPage: true,
        style: SANS_BADGE,
      });
    }

    expect(new URL(await lireImage(page.locator('.c-qr'))).pathname).toBe(`/${prefixe}/${code}`);
    for (const extension of ['png', 'svg']) {
      expect((await request.get(`/qr/${prefixe}/${code}.${extension}`)).status(), extension).toBe(200);
    }
  });
}
