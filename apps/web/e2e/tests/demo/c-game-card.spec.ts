import { expect, type Locator, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';

const ADRESSE = '/demo/composants/c-game-card';
const cartes = (page: Page, cas: string) => page.locator(`[data-cas="${cas}"] .c-game-card`);
const boite = async (cible: Locator) => (await cible.boundingBox())!;

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-game-card');
});

test('deux colonnes, trois à partir de 1024 px', async ({ page }) => {
  await page.goto(ADRESSE);
  const hauts = await cartes(page, 'grille').evaluateAll((toutes) =>
    toutes.map((c) => Math.round(c.getBoundingClientRect().top)),
  );

  expect(hauts.filter((haut) => haut === hauts[0])).toHaveLength(page.viewportSize()!.width < 1024 ? 2 : 3);
});

for (const prefixe of ['', '/en']) {
  test(`aucun contenu ne sort de sa carte (${prefixe || 'fr'})`, async ({ page }) => {
    await page.goto(`${prefixe}${ADRESSE}`);
    const debords = await page
      .locator('.c-game-card')
      .evaluateAll((toutes) => toutes.filter((c) => c.scrollWidth > c.clientWidth).length);

    expect(debords).toBe(0);
  });
}

test('chaque logo est entier, non déformé, sous la mention', async ({ page }) => {
  await page.goto(ADRESSE);
  for (const carte of await cartes(page, 'logos').all()) {
    const image = carte.locator('.c-photo');
    await image.scrollIntoViewIfNeeded();
    await expect(image).toHaveCSS('object-fit', 'contain');
    const [logo, media, mention] = await Promise.all([
      boite(image),
      boite(carte.locator('.c-game-card__media')),
      boite(carte.locator('.c-game-card__officiel')),
    ]);

    expect(logo.y).toBeGreaterThanOrEqual(mention.y + mention.height);
    expect(logo.x).toBeGreaterThanOrEqual(media.x);
    expect(logo.x + logo.width).toBeLessThanOrEqual(media.x + media.width);
    expect(logo.y + logo.height).toBeLessThanOrEqual(media.y + media.height);
  }
});

test('le logo est au-dessus du nom', async ({ page }) => {
  await page.goto(ADRESSE);
  const carte = cartes(page, 'grille').first();
  const media = await boite(carte.locator('.c-game-card__media'));
  const titre = await boite(carte.locator('.c-game-card__titre'));

  expect(media.y + media.height).toBeLessThanOrEqual(titre.y);
});

test('un seul lien, nommé par le jeu, qui couvre toute la carte', async ({ page }) => {
  await page.goto(ADRESSE);
  const carte = cartes(page, 'grille').first();
  await expect(carte.getByRole('link')).toHaveCount(1);
  await expect(carte.getByRole('link')).toHaveAccessibleName('Tekken 8');

  // Au centre du logo, c'est bien le lien qui reçoit le clic
  const media = carte.locator('.c-game-card__media');
  await media.scrollIntoViewIfNeeded();
  const { x, y, width, height } = await boite(media);
  const sous = await page.evaluate(
    ([cx, cy]) => document.elementFromPoint(cx!, cy!)?.className,
    [x + width / 2, y + height / 2],
  );
  expect(sous).toBe('c-game-card__lien');
});

test('au clavier, l’anneau de focus entoure la carte', async ({ page }) => {
  await page.goto(ADRESSE);
  // Après une touche, le focus posé par le test reste « visible »
  await page.keyboard.press('Tab');
  const lien = cartes(page, 'grille').first().locator('.c-game-card__lien');
  await lien.focus();

  await expect(lien).toHaveCSS('outline-style', 'none');
  expect(await lien.evaluate((e) => getComputedStyle(e, '::after').outlineStyle)).toBe('solid');
});

test('des champs vides ne laissent ni ligne ni filet', async ({ page }) => {
  await page.goto(ADRESSE);
  const carte = cartes(page, 'limites').first();

  await expect(carte.getByRole('heading')).toBeVisible();
  const vides = 'a, ul, .c-game-card__origine, .c-game-card__chiffres, .c-game-card__tournois, .c-game-card__joueurs';
  await expect(carte.locator(vides)).toHaveCount(0);
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('les cartes et leur lien sont là', async ({ page }) => {
    await page.goto(ADRESSE);

    await expect(cartes(page, 'grille')).toHaveCount(6);
    await expect(cartes(page, 'grille').first().getByRole('link')).toBeVisible();
  });
});

test('le texte d’une pastille repliée ne touche pas son filet', async ({ page }) => {
  test.skip(page.viewportSize()!.width < 768, 'pas de pastille sous 768 px');
  await page.goto(ADRESSE);
  const marges = await page.locator('.c-game-card__caracteristique').evaluateAll((toutes) =>
    toutes.map((pastille) => {
      const texte = document.createRange();
      texte.selectNodeContents(pastille);
      const dedans = texte.getBoundingClientRect();
      const dehors = pastille.getBoundingClientRect();
      return Math.min(dedans.top - dehors.top, dehors.bottom - dedans.bottom);
    }),
  );

  expect(Math.min(...marges)).toBeGreaterThanOrEqual(3);
});
