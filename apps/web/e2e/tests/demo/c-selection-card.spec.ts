import { expect, type Locator, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';

const ADRESSE = '/demo/composants/c-selection-card';
const cartes = (page: Page) => page.locator('.c-selection-card');
const boite = async (cible: Locator) => (await cible.boundingBox())!;

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-selection-card');
});

test('l’image est à gauche du titre en mobile, au-dessus à partir de 768', async ({ page }) => {
  await page.goto(ADRESSE);
  const carte = cartes(page).first();
  const media = await boite(carte.locator('.c-selection-card__media'));
  const titre = await boite(carte.locator('.c-selection-card__titre'));
  const libelle = carte.locator('.c-selection-card__libelle');

  if (page.viewportSize()!.width < 768) {
    expect(media.x + media.width).toBeLessThanOrEqual(titre.x);
    // Sur toute la hauteur de la carte, filet compris
    expect(Math.abs((await boite(carte)).height - media.height)).toBeLessThanOrEqual(2);
    // Lu, mais pas montré
    expect((await boite(libelle)).width).toBeLessThanOrEqual(1);
  } else {
    expect(media.y + media.height).toBeLessThanOrEqual(titre.y);
    expect(media.height / media.width).toBeCloseTo(9 / 16, 1);
    expect((await boite(libelle)).width).toBeGreaterThan(50);
  }
});

test('un texte long ne sort pas de sa carte', async ({ page }) => {
  await page.goto(ADRESSE);
  const debords = await cartes(page).evaluateAll((toutes) => toutes.map((c) => c.scrollWidth - c.clientWidth));

  expect(debords).toEqual([0, 0, 0]);
});

test('toute la carte est cliquable, l’anneau de focus l’entoure', async ({ page }) => {
  await page.goto(ADRESSE);
  const lien = cartes(page).first().locator('.c-selection-card__lien');
  await lien.focus();

  expect(await lien.evaluate((e) => getComputedStyle(e, '::after').outlineStyle)).toBe('solid');
  const media = await boite(cartes(page).first().locator('.c-selection-card__media'));
  const sous = await page.evaluate(
    ([x, y]) => document.elementFromPoint(x!, y!)?.className,
    [media.x + media.width / 2, media.y + media.height / 2],
  );
  expect(sous).toBe('c-selection-card__lien');
});
