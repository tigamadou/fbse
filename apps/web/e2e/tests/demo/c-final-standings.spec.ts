import { expect, type Locator, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';
import { zonesTropPetites } from '../../outils/zone-tactile';

const ADRESSE = '/demo/composants/c-final-standings';
const exemple = (page: Page, cas: string) => page.locator(`[data-cas="${cas}"]`);

/** Chaque mot tient sur une ligne, dans sa boîte et dans l'écran : le texte se lit en entier. */
const entier = (element: Locator) =>
  element.evaluate((e) => {
    const noeud = e.firstChild!;
    const mots = [...noeud.textContent!.matchAll(/\S+/g)].map(({ 0: mot, index }) => {
      const etendue = document.createRange();
      etendue.setStart(noeud, index);
      etendue.setEnd(noeud, index + mot.length);
      const rects = Array.from(etendue.getClientRects());
      return rects.length === 1 && rects[0]!.left >= 0 && rects[0]!.right <= document.documentElement.clientWidth;
    });
    return mots.every(Boolean) && e.scrollWidth <= e.clientWidth;
  });

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-final-standings');
});

for (const [prefixe, texte] of [
  ['', 'Joueur non affiché'],
  ['/en', 'Player not shown'],
] as const) {
  test(`« ${texte} » se lit en entier, à 320 px comme ailleurs`, async ({ page }, info) => {
    for (const largeur of [320, Number(info.project.name)]) {
      await page.setViewportSize({ width: largeur, height: 800 });
      await page.goto(`${prefixe}${ADRESSE}`);
      const noms = exemple(page, 'masque').locator('.c-final-standings__nom--masque');
      await expect(noms).toHaveText([texte, texte, texte, texte]);
      for (const nom of await noms.all()) expect(await entier(nom)).toBe(true);
      const debordement = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(debordement).toBe(0);
    }
  });
}

test('les places les plus longues ne débordent pas de leur colonne, à 320 px comme ailleurs', async ({
  page,
}, info) => {
  for (const largeur of [320, Number(info.project.name)]) {
    await page.setViewportSize({ width: largeur, height: 800 });
    for (const prefixe of ['', '/en']) {
      await page.goto(`${prefixe}${ADRESSE}`);
      const debordements = await page
        .locator('.c-final-standings__place')
        .evaluateAll((places) => places.filter((p) => p.scrollWidth > p.clientWidth).length);
      expect(debordements).toBe(0);
    }
  }
});

test('le vainqueur se lit par la graisse, dans la couleur des autres', async ({ page }) => {
  await page.goto(ADRESSE);
  const noms = exemple(page, 'vainqueur').locator('.c-final-standings__nom');

  await expect(noms.first()).toHaveCSS('font-weight', '700');
  await expect(noms.nth(1)).toHaveCSS('font-weight', '400');
  await expect(noms.first()).toHaveCSS('color', 'rgb(20, 20, 20)');
  await expect(noms.nth(1)).toHaveCSS('color', 'rgb(20, 20, 20)');
});

test('chaque lien offre au moins 44 px au doigt', async ({ page }) => {
  await page.goto(ADRESSE);

  expect(await zonesTropPetites(await exemple(page, 'vainqueur').getByRole('link').all())).toEqual([]);
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('les camps montrés restent des liens', async ({ page }) => {
    await page.goto(ADRESSE);

    await expect(exemple(page, 'vainqueur').getByRole('link', { name: 'Kpakpato' })).toHaveAttribute(
      'href',
      '#kpakpato',
    );
    await expect(exemple(page, 'masque').getByRole('link')).toHaveCount(1);
  });
});
