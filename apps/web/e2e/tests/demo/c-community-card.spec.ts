import { expect, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';

const ADRESSE = '/demo/composants/c-community-card';
const cartes = (page: Page, cas: string) => page.locator(`[data-cas="${cas}"] .c-community-card`);

async function cliquerLaCouverture(page: Page): Promise<void> {
  await page.goto(ADRESSE);
  const media = cartes(page, 'liens').first().locator('.c-community-card__media');
  await media.scrollIntoViewIfNeeded();
  const boite = (await media.boundingBox())!;
  await page.mouse.click(boite.x + boite.width / 2, boite.y + boite.height / 2);
}

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-community-card');
});

test('un clic sur la couverture suit le lien', async ({ page }) => {
  await cliquerLaCouverture(page);

  await expect(page).toHaveURL(/#communaute$/);
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('un clic sur la couverture suit le lien', async ({ page }) => {
    await cliquerLaCouverture(page);

    await expect(page).toHaveURL(/#communaute$/);
  });
});

test('le survol agrandit la couverture, avec lien seulement', async ({ page }) => {
  await page.goto(ADRESSE);
  const avecLien = cartes(page, 'liens').first();
  await expect(avecLien.locator('.c-photo')).toHaveCSS('transform', 'none');
  await avecLien.hover();
  await expect(avecLien.locator('.c-photo')).not.toHaveCSS('transform', 'none');

  const sansLien = cartes(page, 'liens').nth(1);
  await sansLien.hover();
  await expect(sansLien.locator('.c-photo')).toHaveCSS('transform', 'none');
});

test('mouvement réduit : la couverture ne bouge pas', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(ADRESSE);
  const carte = cartes(page, 'liens').first();
  await carte.hover();

  await expect(carte.locator('.c-photo')).toHaveCSS('transform', 'none');
});

test('sans lien, la carte n’a aucun arrêt clavier', async ({ page }) => {
  await page.goto(ADRESSE);
  const carte = cartes(page, 'liens').nth(1);

  await expect(carte).toBeVisible();
  await expect(carte.locator('a, button, [tabindex]')).toHaveCount(0);
});

test('avec lien, le focus entoure la carte', async ({ page }) => {
  await page.goto(ADRESSE);
  // Le premier arrêt est le retour à la liste, le second la première carte
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  const lien = page.locator('.c-community-card__lien').first();

  await expect(lien).toBeFocused();
  await expect(lien).toHaveCSS('outline-style', 'none');
  expect(await lien.evaluate((element) => getComputedStyle(element, '::after').outlineStyle)).toBe('solid');
});

test('un nom et cinq plateformes ne débordent pas', async ({ page }) => {
  await page.goto(ADRESSE);
  await expect(cartes(page, 'longs').first().locator('li')).toHaveCount(5);

  const debordements = await page
    .locator('.c-community-card')
    .evaluateAll((tout) => tout.filter((carte) => carte.scrollWidth > carte.clientWidth).length);

  expect(debordements).toBe(0);
});

test('au clavier, l’anneau de focus est peint autour de la carte', async ({ page }) => {
  await page.goto(ADRESSE);
  // Après une touche, le focus posé par le test reste « visible »
  await page.keyboard.press('Tab');
  const carte = cartes(page, 'liens').first();
  const lien = carte.locator('.c-community-card__lien');
  await lien.focus();
  const { x, y, height } = (await carte.boundingBox())!;
  // Une bande hors de la carte, à sa gauche : un anneau rogné n'y laisse rien
  const bande = { x: x - 3, y: y + height / 2 - 10, width: 2, height: 20 };
  const avec = await page.screenshot({ clip: bande });
  await lien.blur();

  expect(avec.equals(await page.screenshot({ clip: bande }))).toBe(false);
});

test('à zéro membre : aucun effectif écrit, et aucun pied de carte sans plateforme', async ({ page }) => {
  for (const [prefixe, zero] of [
    ['', /\b0 membre/],
    ['/en', /\b0 member/],
  ] as const) {
    await page.goto(`${prefixe}${ADRESSE}`);
    const sansEffectif = page.locator('.c-community-card:not(:has(.c-community-card__membres))');

    await expect(sansEffectif).toHaveCount(2);
    await expect(sansEffectif.first().locator('.c-community-card__pied li')).toHaveText(['WhatsApp', 'Discord']);
    await expect(sansEffectif.nth(1).locator('.c-community-card__pied')).toHaveCount(0);
    await expect(page.locator('main')).not.toContainText(zero);
  }
});
