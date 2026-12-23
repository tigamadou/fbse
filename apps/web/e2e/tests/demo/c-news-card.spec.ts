import { expect, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';

const ADRESSE = '/demo/composants/c-news-card';
const cartes = (page: Page, cas: string) => page.locator(`[data-cas="${cas}"] .c-news-card`);

async function cliquerLaPhoto(page: Page): Promise<void> {
  await page.goto(ADRESSE);
  const media = cartes(page, 'accueil').first().locator('.c-news-card__media');
  await media.scrollIntoViewIfNeeded();
  const boite = (await media.boundingBox())!;
  await page.mouse.click(boite.x + boite.width / 2, boite.y + boite.height / 2);
}

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-news-card');
});

test('la variante ligne devient une carte à partir de 768 px', async ({ page }) => {
  await page.goto(ADRESSE);
  const carte = cartes(page, 'ligne').first();
  const media = (await carte.locator('.c-news-card__media').boundingBox())!;
  const titre = (await carte.locator('.c-news-card__titre').boundingBox())!;

  if (page.viewportSize()!.width < 768) {
    expect(media.x + media.width).toBeLessThanOrEqual(titre.x);
    expect(media.width).toBeCloseTo(media.height, 0);
    await expect(carte.locator('.c-news-card__chapo')).toBeHidden();
  } else {
    expect(titre.y).toBeGreaterThanOrEqual(media.y + media.height);
    await expect(carte.locator('.c-news-card__chapo')).toBeVisible();
  }
});

test('un clic sur la photo suit le lien', async ({ page }) => {
  await cliquerLaPhoto(page);

  await expect(page).toHaveURL(/#actualite$/);
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('un clic sur la photo suit le lien', async ({ page }) => {
    await cliquerLaPhoto(page);

    await expect(page).toHaveURL(/#actualite$/);
  });
});

test('le survol agrandit la photo, avec lien seulement', async ({ page }) => {
  await page.goto(ADRESSE);
  const avecLien = cartes(page, 'accueil').first();
  await avecLien.hover();
  await expect(avecLien.locator('.c-photo')).not.toHaveCSS('transform', 'none');

  const sansLien = cartes(page, 'accueil').nth(1);
  await sansLien.hover();
  await expect(sansLien.locator('.c-photo')).toHaveCSS('transform', 'none');
});

test('mouvement réduit : la photo ne bouge pas', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(ADRESSE);
  const carte = cartes(page, 'accueil').first();
  await carte.hover();

  await expect(carte.locator('.c-photo')).toHaveCSS('transform', 'none');
});

test('au clavier, le focus entoure la carte', async ({ page }) => {
  await page.goto(ADRESSE);
  // Le premier arrêt est le retour à la liste, le second la première carte
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  const lien = page.locator('.c-news-card__lien').first();

  await expect(lien).toBeFocused();
  expect(await lien.evaluate((element) => getComputedStyle(element, '::after').outlineStyle)).toBe('solid');
});

test('un titre très long ne déborde pas', async ({ page }) => {
  await page.goto(ADRESSE);

  const debordements = await page
    .locator('.c-news-card')
    .evaluateAll((tout) => tout.filter((carte) => carte.scrollWidth > carte.clientWidth).length);

  expect(debordements).toBe(0);
});
