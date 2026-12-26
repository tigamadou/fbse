import { expect, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';
import { zonesTropPetites } from '../../outils/zone-tactile';

const ADRESSE = '/demo/composants/c-alphabet-index';

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-alphabet-index');
});

test('sous 1024 px, la rangée défile sans faire déborder la page', async ({ page }) => {
  test.skip(page.viewportSize()!.width !== 375, 'La rangée ne déborde qu’en mobile');
  await page.goto(ADRESSE);
  const rangee = page.locator('.c-alphabet-index ul');

  expect(await rangee.evaluate((ul) => ul.scrollWidth - ul.clientWidth)).toBeGreaterThan(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(
    0,
  );
});

test('au clavier, atteindre Z le fait entrer dans l’écran', async ({ page }) => {
  await page.goto(ADRESSE);
  const z = page.getByRole('link', { name: 'Z', exact: true });
  await page.getByRole('link', { name: 'T', exact: true }).focus();
  await page.keyboard.press('Tab');

  await expect(z).toBeFocused();
  // À une fraction de pixel près : le défilement au focus s’arrête sur un pixel entier
  await expect(z).toBeInViewport({ ratio: 0.99 });
});

test('à partir de 1024 px, les lettres tiennent en deux colonnes lues de haut en bas', async ({ page }) => {
  test.skip(page.viewportSize()!.width < 1024, 'Rangée sous 1024 px');
  await page.goto(ADRESSE);
  const lettres = await page.locator('.c-alphabet-index__lettre').evaluateAll((elements) =>
    elements.map((element) => {
      const { x, y } = element.getBoundingClientRect();
      return { x, y };
    }),
  );
  const hauteur = (await page.locator('.c-alphabet-index').boundingBox())!.height;

  expect(lettres).toHaveLength(27);
  // De A à N, puis de O à Z et « # »
  const [gauche, droite] = [lettres.slice(0, 14), lettres.slice(14)];
  for (const colonne of [gauche, droite]) {
    expect(new Set(colonne.map(({ x }) => x)).size).toBe(1);
    expect(colonne.map(({ y }) => y)).toEqual(
      gauche.slice(0, colonne.length).map((_, rang) => lettres[0]!.y + rang * 44),
    );
  }
  expect(droite[0]!.x).toBeGreaterThanOrEqual(gauche[0]!.x + 44);
  expect(hauteur).toBe(14 * 44);
});

test('à partir de 1024 px, la tabulation descend la première colonne puis la seconde', async ({ page }) => {
  test.skip(page.viewportSize()!.width < 1024, 'Rangée sous 1024 px');
  await page.goto(ADRESSE);
  const parcourus: (string | null)[] = [];
  await page.getByRole('link', { name: 'A', exact: true }).focus();

  for (let rang = 0; rang < 15; rang += 1) {
    parcourus.push(await page.locator(':focus').textContent());
    await page.keyboard.press('Tab');
  }

  expect(parcourus.join('')).toBe('ABCDFGHKLMRSTZ#');
});

test('chaque lien offre au moins 44 × 44 px', async ({ page }) => {
  await page.goto(ADRESSE);
  const liens = await page.locator('a.c-alphabet-index__lettre').all();

  expect(liens).toHaveLength(15);
  expect(await zonesTropPetites(liens)).toEqual([]);
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('une lettre s’ajoute à l’adresse, puis se retire', async ({ page }) => {
    await page.goto(`${ADRESSE}?jeu=a`);
    await page.getByRole('link', { name: 'S', exact: true }).click();
    await expect(page).toHaveURL(`${ADRESSE}?jeu=a&lettre=S`);

    await page.getByRole('link', { name: 'Retirer la lettre S' }).click();
    await expect(page).toHaveURL(`${ADRESSE}?jeu=a`);
  });
});
