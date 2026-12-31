import { expect, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';

const ADRESSE = '/demo/composants/c-bracket-match';
const carte = (page: Page, cas: string) => page.locator(`[data-cas="${cas}"] .c-bracket-match`).first();

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-bracket-match');
});

test('le nom accessible d’un match terminé est sa phrase', async ({ page }) => {
  await page.goto(ADRESSE);

  await expect(carte(page, 'termine')).toHaveAccessibleName(
    'M9, quart de finale, Kpakpato 2, Ayaba 1, vainqueur Kpakpato',
  );
});

test('le vainqueur se lit par la graisse', async ({ page }) => {
  await page.goto(ADRESSE);
  const termine = carte(page, 'termine');

  await expect(termine.locator('.is-winner .c-bracket-match__nom')).toHaveCSS('font-weight', '700');
  await expect(termine.locator('.is-loser .c-bracket-match__nom')).toHaveCSS('font-weight', '400');
});

test('le rouge n’apparaît que sur les matchs en direct', async ({ page }) => {
  await page.goto(ADRESSE);
  const rouges = await page.locator('.c-bracket-match').evaluateAll((cartes) => {
    const ROUGES = ['rgb(232, 17, 45)', 'rgb(184, 13, 35)'];
    const rougit = (element: Element) => {
      const style = getComputedStyle(element);
      return [style.color, style.borderTopColor, style.backgroundColor].some((c) => ROUGES.includes(c));
    };
    return cartes.map((c) => ({
      direct: c.classList.contains('is-direct'),
      rouge: [c, ...Array.from(c.querySelectorAll('*'))].some(rougit),
    }));
  });

  expect(rouges.some(({ direct }) => direct)).toBe(true);
  for (const { direct, rouge } of rouges) expect(rouge).toBe(direct);
});

test('la carte a la largeur d’un nœud, le nom long est coupé sans débordement', async ({ page }) => {
  await page.goto(`/en${ADRESSE}`);
  const nom = carte(page, 'long').locator('.c-bracket-match__nom').first();

  expect((await carte(page, 'long').boundingBox())!.width).toBe(196);
  expect(await nom.evaluate((n) => n.scrollWidth > n.clientWidth)).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(
    0,
  );
});

for (const [prefixe, mention] of [
  ['', 'Joueur non affiché'],
  ['/en', 'Player not shown'],
]) {
  test(`« ${mention} » se lit en entier, dense ou non, sans agrandir la carte`, async ({ page }) => {
    await page.goto(`${prefixe}${ADRESSE}`);

    for (const cas of ['masque', 'dense']) {
      const noms = page.locator(`[data-cas="${cas}"] .c-bracket-match__nom`, { hasText: mention });
      await expect(noms).toHaveCount(5);
      // Ni plus large que sa place, ni sortie de sa ligne : la hauteur défilante compterait les jambages des lettres
      const coupes = await noms.evaluateAll((elements) =>
        elements.filter((nom) => {
          const [boite, ligne] = [nom.getBoundingClientRect(), nom.parentElement!.getBoundingClientRect()];
          return nom.scrollWidth > nom.clientWidth || boite.top < ligne.top || boite.bottom > ligne.bottom;
        }),
      );
      expect(coupes, cas).toHaveLength(0);
      // La mention tient dans la hauteur d’une ligne : le tableau du lot 8 en dépend
      const hauteurs = await page
        .locator(`[data-cas="${cas}"] .c-bracket-match__cadre`)
        .evaluateAll((cadres) => cadres.map((c) => c.getBoundingClientRect().height));
      const modele = await page
        .locator(`[data-cas="${cas === 'dense' ? 'dense' : 'termine'}"] .c-bracket-match__cadre`)
        .first()
        .evaluate((c) => c.getBoundingClientRect().height);
      for (const hauteur of hauteurs) expect(hauteur).toBe(modele);
    }
  });
}

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('chaque match consultable reste un lien, jamais un bye', async ({ page }) => {
    await page.goto(ADRESSE);

    await expect(carte(page, 'termine')).toHaveAttribute('href', `${ADRESSE}?match=9`);
    await expect(page.locator('a.c-bracket-match.is-exempte')).toHaveCount(0);
  });
});
