import { expect, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';
import { zonesTropPetites } from '../../outils/zone-tactile';

const ADRESSE = '/demo/composants/c-association-directory';
const annuaire = (page: Page, cas = 'complet') => page.locator(`[data-cas="${cas}"] .c-association-directory`);

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-association-directory');
});

test('une colonne, puis deux, trois et quatre ; même hauteur par rangée', async ({ page }) => {
  await page.goto(ADRESSE);
  const largeur = page.viewportSize()!.width;
  const colonnes = largeur < 768 ? 1 : largeur < 1024 ? 2 : largeur < 1440 ? 3 : 4;
  const boites = await annuaire(page)
    .locator('article')
    .evaluateAll((cartes) => cartes.map((carte) => carte.getBoundingClientRect().toJSON() as DOMRect));
  const rangee = boites.filter(({ y }) => Math.abs(y - boites[0]!.y) < 1);

  expect(rangee).toHaveLength(colonnes);
  expect(new Set(rangee.map(({ height }) => Math.round(height))).size).toBe(1);
});

test('liens d’au moins 44 px', async ({ page }) => {
  await page.goto(ADRESSE);

  const liens = await annuaire(page).getByRole('link').all();
  expect(liens).toHaveLength(5);
  expect(await zonesTropPetites(liens)).toEqual([]);
});

test('le repli d’un sigle de huit lettres larges tient dans son cadre, sur une ligne, et dans la carte', async ({
  page,
}) => {
  await page.goto(ADRESSE);
  await page.evaluate(() => document.fonts.ready);

  const mesure = await annuaire(page, 'long')
    .locator('article')
    .first()
    .evaluate((carte) => {
      const cadre = carte.querySelector('.c-association-directory__sigle')!;
      const plage = document.createRange();
      plage.selectNodeContents(cadre);
      const [c, f, t] = [carte, cadre, plage].map((e) => e.getBoundingClientRect());
      return {
        sigle: cadre.textContent,
        lignes: new Set(Array.from(plage.getClientRects()).map(({ top }) => Math.round(top))).size,
        // Marge entre le texte et le bord du cadre, à gauche et à droite
        gauche: t!.left - f!.left,
        droite: f!.right - t!.right,
        dansLaCarte: f!.right <= c!.right,
      };
    });

  expect(mesure.sigle).toBe('MMMMMMMM');
  expect(mesure.lignes, JSON.stringify(mesure)).toBe(1);
  expect(mesure.gauche, JSON.stringify(mesure)).toBeGreaterThanOrEqual(2);
  expect(mesure.droite, JSON.stringify(mesure)).toBeGreaterThanOrEqual(2);
  expect(mesure.dansLaCarte).toBe(true);
});

test('au clavier, l’anneau entoure la carte par l’extérieur', async ({ page }) => {
  await page.goto(ADRESSE);
  const lien = annuaire(page).getByRole('link').first();
  await lien.focus();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');

  const anneau = await lien.evaluate((a) => {
    const { outlineStyle, outlineOffset } = getComputedStyle(a, '::after');
    return { outlineStyle, outlineOffset };
  });
  expect(anneau).toEqual({ outlineStyle: 'solid', outlineOffset: '2px' });
});
