import { expect, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';

const ADRESSE = '/demo/composants/c-venue-specs';
const exemple = (page: Page, cas = 'complet') => page.locator(`[data-cas="${cas}"] .c-venue-specs`);

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-venue-specs');
});

test('le libellé est au-dessus de la valeur sous 768 px, à sa gauche au-delà', async ({ page }) => {
  await page.goto(ADRESSE);
  for (const cas of ['complet', 'long']) {
    const libelle = (await exemple(page, cas).locator('dt').first().boundingBox())!;
    const valeur = (await exemple(page, cas).locator('dd').first().boundingBox())!;

    if (page.viewportSize()!.width < 768) {
      expect(valeur.y).toBeGreaterThanOrEqual(libelle.y + libelle.height);
      expect(valeur.x).toBeCloseTo(libelle.x, 0);
    } else {
      expect(valeur.x).toBeGreaterThanOrEqual(libelle.x + libelle.width);
      expect(valeur.y).toBeCloseTo(libelle.y, 0);
    }
  }
});

test('aucun débordement avec des textes de 160 caractères', async ({ page }) => {
  await page.goto(`/en${ADRESSE}`);

  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth),
  ).toBe(0);
});
