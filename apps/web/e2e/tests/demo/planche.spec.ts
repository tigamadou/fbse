import { expect, type Page, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { prepareZXingModule, readBarcodes } from 'zxing-wasm/reader';
import { verifierAccessibilite } from '../../outils/accessibilite';
import { verifierDemo } from '../../outils/demo';

const ADRESSE = '/demo/composants/planche';

// Par défaut, la bibliothèque télécharge son wasm d'un CDN
const wasm = createRequire(import.meta.url).resolve('zxing-wasm/reader/zxing_reader.wasm');
prepareZXingModule({ overrides: { wasmBinary: new Uint8Array(readFileSync(wasm)).buffer } });

test('la planche passe en français et en anglais', async ({ page }, info) => {
  await verifierDemo(page, info, 'planche');
});

test('la planche n’est pas indexée', async ({ page }) => {
  await page.goto(ADRESSE);

  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
});

// L'anglais allonge les libellés : les deux contrôles « sur une ligne » valent dans les deux langues
for (const { prefixe, langue } of [
  { prefixe: '', langue: 'fr' },
  { prefixe: '/en', langue: 'en' },
]) {
  test(`les libellés de la grille des boutons tiennent sur une ligne, en ${langue}`, async ({ page }) => {
    await page.goto(`${prefixe}${ADRESSE}`);
    await expect(page.locator('html')).toHaveAttribute('lang', langue);
    const hauteurs = await page
      .locator('[data-etat] button')
      .evaluateAll((boutons) => boutons.map((b) => b.clientHeight));

    expect(hauteurs).toEqual(Array(12).fill(hauteurs[0]));
    expect(hauteurs[0]).toBeLessThanOrEqual(44);
  });

  test(`les noms d’un match ne se coupent pas, en ${langue}`, async ({ page }) => {
    await page.goto(`${prefixe}${ADRESSE}`);
    await expect(page.locator('html')).toHaveAttribute('lang', langue);
    const lignes = page.locator('.p-planche__matchs');

    for (const nom of ['Kpakpato', 'Ayaba', 'Sèna', 'Gbèto']) {
      // Une seule ligne de texte : moins de deux fois l'interligne
      expect((await lignes.getByText(nom, { exact: true }).boundingBox())?.height).toBeLessThan(30);
    }
  });
}

test('le podium se lit 1, 2, 3', async ({ page }) => {
  await page.goto(ADRESSE);
  const texte = await page.getByRole('list', { name: 'Podium' }).textContent();

  expect(texte).toMatch(/Kpakpato.*Zangbéto.*Ayaba/);
});

test('chaque carte est un seul lien qui répond 200', async ({ page, request }) => {
  await page.goto(ADRESSE);
  const cartes = await page.locator('[data-planche] article').all();

  expect(cartes).toHaveLength(3);
  for (const carte of cartes) {
    await expect(carte.getByRole('link')).toHaveCount(1);
    const adresse = await carte.getByRole('link').getAttribute('href');
    expect((await request.get(adresse!)).status()).toBe(200);
  }
});

test('le tableau défile dans son cadre : la dernière colonne reste atteignable', async ({ page }) => {
  await page.goto(ADRESSE);
  const points = page.getByRole('columnheader', { name: 'Points' });
  await points.scrollIntoViewIfNeeded();

  await expect(points).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(
    0,
  );
});

test('un tableau trié depuis l’adresse reste accessible', async ({ page }) => {
  await page.goto(`${ADRESSE}?tri=points&sens=desc`);

  await expect(page.locator('tbody tr').first()).toContainText('Zangbéto');
  await verifierAccessibilite(page);
});

test('aucune animation avec mouvement réduit', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto(ADRESSE);
  const blocs = page.locator('[data-planche] .c-skeleton__bloc');
  const animations = () => blocs.evaluateAll((e) => [...new Set(e.map((b) => getComputedStyle(b).animationName))]);
  // Témoin : sans préférence, les blocs de chargement sont bien animés
  expect(await animations()).toEqual(['c-skeleton-pulsation']);

  await page.emulateMedia({ reducedMotion: 'reduce' });

  // « none », et pas seulement une durée écrasée par la règle globale du socle
  expect(await animations()).toEqual(['none']);
  expect(await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length)).toBe(0);
});

test('le QR mesure 240 px et reste entier', async ({ page }) => {
  await page.goto(ADRESSE);
  const qr = page.getByRole('img', { name: /^QR code vers / });
  const boite = await qr.boundingBox();

  expect(boite?.width).toBe(240);
  expect(boite?.height).toBe(240);
});

// Les états Survol et Focus montrent les styles réels du bouton : Chromium force leur pseudo-classe
const FORCAGES = { survol: ['hover'], focus: ['focus', 'focus-visible'] };

async function forcerEtats(page: Page): Promise<void> {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('DOM.enable');
  await cdp.send('CSS.enable');
  const { root } = await cdp.send('DOM.getDocument');
  for (const [etat, forcedPseudoClasses] of Object.entries(FORCAGES)) {
    const selector = `[data-etat="${etat}"] button`;
    const { nodeIds } = await cdp.send('DOM.querySelectorAll', { nodeId: root.nodeId, selector });
    for (const nodeId of nodeIds) await cdp.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses });
  }
}

test('capture la planche avec les états forcés', async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(ADRESSE);
  await page.evaluate(() => document.fonts.ready);
  await forcerEtats(page);

  await expect(page.locator('[data-etat="survol"] button').first()).toHaveCSS('background-color', 'rgb(51, 51, 51)');
  for (const bouton of await page.locator('[data-etat="focus"] button').all()) {
    await expect(bouton).toHaveCSS('outline-width', '2px');
  }
  for (const bouton of await page.locator('[data-etat="repos"] button').all()) {
    await expect(bouton).toHaveCSS('outline-style', 'none');
  }
  await page
    .locator('[data-planche]')
    .screenshot({ path: `resultats/captures/planche-etats-${info.project.name}.png` });
});

test('le second contour borde la zone de silence, en retrait sur les quatre bords', async ({ page }) => {
  await page.goto(ADRESSE);
  const qr = page.getByRole('img', { name: /^QR code vers / });
  const modules = Number((await qr.locator('svg').getAttribute('viewBox'))!.split(' ')[2]);
  const exterieur = (await page.locator('.p-planche__contour').first().boundingBox())!;
  const interieur = (await page.locator('.p-planche__contour--silence').boundingBox())!;
  const retrait = (exterieur.width * 4) / modules - 1;
  const retraits = [
    interieur.x - exterieur.x,
    interieur.y - exterieur.y,
    exterieur.x + exterieur.width - (interieur.x + interieur.width),
    exterieur.y + exterieur.height - (interieur.y + interieur.height),
  ];

  for (const mesure of retraits) expect(Math.abs(mesure - retrait)).toBeLessThanOrEqual(1);
});

test('le QR se lit avec ses contours affichés', async ({ page }) => {
  await page.goto(ADRESSE);
  // Le badge de développement de Next, fixe en bas de fenêtre, peut recouvrir le code
  const image = await page.locator('.p-planche__code').screenshot({ style: 'nextjs-portal { display: none }' });
  const [resultat] = await readBarcodes(image, { formats: ['QRCode'], tryHarder: true });

  expect(resultat?.text).toMatch(/^https?:\/\//);
  await expect(page.locator('.p-planche__lien')).toHaveText(resultat!.text.replace(/^https?:\/\//, ''));
});
