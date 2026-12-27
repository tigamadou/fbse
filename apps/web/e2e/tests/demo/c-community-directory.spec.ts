import { expect, type Page, test } from '@playwright/test';
import { verifierAccessibilite } from '../../outils/accessibilite';
import { verifierDemo } from '../../outils/demo';
import { attendreHydratation } from '../../outils/hydratation';
import { zonesTropPetites } from '../../outils/zone-tactile';

const ADRESSE = '/demo/composants/c-community-directory';
const annuaire = (page: Page) => page.locator('[data-cas="annuaire"] .c-community-directory');
const carte = (page: Page, rang = 0) => annuaire(page).locator('article').nth(rang);
const icone = (page: Page) => carte(page).locator('.c-community-directory__qr');
const rejoindre = (page: Page) => carte(page).getByRole('link', { name: /Rejoindre · WhatsApp|Join · WhatsApp/ });
/** La route réelle des fichiers QR d'une communauté vient avec le lot du partage. */
const SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1"><path d="M0 0h1v1H0z"/></svg>';

const chemins = (page: Page) => {
  const demandes: string[] = [];
  page.on('request', (requete) => {
    const { pathname } = new URL(requete.url());
    if (/^(\/en)?\/qr\//.test(pathname)) demandes.push(pathname);
  });
  return demandes;
};

test('conforme en FR et EN, sans demander aucun code QR', async ({ page }, info) => {
  const demandes = chemins(page);

  await verifierDemo(page, info, 'c-community-directory');

  expect(demandes).toEqual([]);
});

test('la modale demande le code à l’ouverture, se ferme par Échap et rend le focus', async ({ page }, info) => {
  await page.route('**/qr/k/**', (route) => route.fulfill({ contentType: 'image/svg+xml', body: SVG }));
  const demandes = chemins(page);
  await page.goto(ADRESSE, { waitUntil: 'networkidle' });
  await attendreHydratation(icone(page));
  expect(demandes).toEqual([]);

  await icone(page).focus();
  await page.keyboard.press('Enter');

  const modale = page.getByRole('dialog', { name: 'Les Tisserins' });
  await expect(modale).toBeVisible();
  await expect(modale.getByRole('img', { name: /^QR code vers .*\/k\/tkc\/wa$/ })).toBeVisible();
  await expect(modale.getByText('Scannez pour rejoindre le groupe WhatsApp')).toBeVisible();
  expect(demandes).toEqual(['/qr/k/tkc/wa.svg']);
  await verifierAccessibilite(page);
  await page.screenshot({ path: `resultats/captures/c-community-directory-modale-${info.project.name}.png` });

  await page.keyboard.press('Escape');

  await expect(modale).toBeHidden();
  await expect(icone(page)).toBeFocused();
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  // Aucun clic : « Rejoindre » mène hors du site
  test('l’icône mène au plein écran et « Rejoindre » au lien court', async ({ page }) => {
    await page.goto(ADRESSE);

    await expect(icone(page)).toHaveAttribute('href', '/qr/k/tkc/wa');
    await expect(rejoindre(page)).toHaveAttribute('href', '/k/tkc/wa');
    await expect(rejoindre(page)).toHaveAttribute('rel', 'nofollow noopener noreferrer');
  });
});

test('une colonne, puis deux, puis trois ; les boutons d’une rangée s’alignent', async ({ page }) => {
  await page.goto(ADRESSE);
  const largeur = page.viewportSize()!.width;
  const colonnes = largeur < 768 ? 1 : largeur < 1024 ? 2 : 3;
  const boites = await Promise.all([0, 1, 2].map(async (rang) => (await carte(page, rang).boundingBox())!));

  expect(boites.filter(({ y }) => Math.abs(y - boites[0].y) < 1)).toHaveLength(colonnes);
  if (colonnes === 3) {
    const bas = await Promise.all(
      [0, 1, 2].map(async (rang) => {
        const actions = (await carte(page, rang).locator('.c-community-directory__actions').boundingBox())!;
        return actions.y + actions.height;
      }),
    );
    expect(Math.max(...bas) - Math.min(...bas)).toBeLessThanOrEqual(1);
  }
});

test('les plateformes sont masquées sous 768 px, les membres et le bouton gardés', async ({ page }) => {
  await page.goto(ADRESSE);
  const plateformes = carte(page).locator('.c-community-directory__plateformes');

  if (page.viewportSize()!.width < 768) await expect(plateformes).toBeHidden();
  else await expect(plateformes).toBeVisible();
  await expect(carte(page).locator('.c-community-directory__membres')).toHaveText('312\u00a0membres');
  await expect(rejoindre(page)).toBeVisible();
});

test('boutons, icônes et liens de 44 px', async ({ page }) => {
  await page.goto(ADRESSE);

  // Visibles seulement : les modales fermées portent aussi un lien
  const cibles = await annuaire(page).locator('a:visible').all();
  expect(cibles.length).toBeGreaterThan(8);
  expect(await zonesTropPetites(cibles)).toEqual([]);
});

test('un sigle de six lettres larges tient dans le rond', async ({ page }) => {
  await page.goto(ADRESSE);
  await page.evaluate(() => document.fonts.ready);

  const mesure = await carte(page, 4)
    .locator('.c-community-directory__sigle')
    .evaluate((rond) => {
      const plage = document.createRange();
      plage.selectNodeContents(rond);
      const rayon = rond.getBoundingClientRect().width / 2;
      // Demi-hauteur d'une capitale : la corde du rond à cette hauteur borne la largeur du texte
      const capitale = parseFloat(getComputedStyle(rond).fontSize) * 0.35;
      return {
        sigle: rond.textContent,
        texte: plage.getBoundingClientRect().width,
        lignes: new Set(Array.from(plage.getClientRects()).map(({ top }) => Math.round(top))).size,
        place: 2 * Math.sqrt(rayon ** 2 - capitale ** 2),
      };
    });

  expect(mesure.sigle).toBe('MMMMMM');
  expect(mesure.lignes, JSON.stringify(mesure)).toBe(1);
  expect(mesure.texte, JSON.stringify(mesure)).toBeLessThanOrEqual(mesure.place);
});
