import { expect, type Locator, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';

const ADRESSE = '/demo/composants/c-podium';

const boite = async (element: Locator) => (await element.boundingBox())!;

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-podium');
});

test('à l’écran le 2e est à gauche du 1er, le 3e à droite', async ({ page }) => {
  await page.goto(ADRESSE);
  const podium = page.locator('.c-podium').first();
  const [premier, deuxieme, troisieme] = await Promise.all(
    [1, 2, 3].map((rang) => boite(podium.locator(`.c-podium__rang--${rang}`))),
  );

  expect(deuxieme!.x).toBeLessThan(premier!.x);
  expect(troisieme!.x).toBeGreaterThan(premier!.x);
});

test('le DOM se lit 1, 2, 3', async ({ page }) => {
  await page.goto(ADRESSE);

  await expect(page.locator('.c-podium').first().locator(':scope > li .c-podium__numero .u-sr-only')).toHaveText([
    '1er',
    '2e',
    '3e',
  ]);
});

test('un podium à un seul rang est centré', async ({ page }) => {
  await page.goto(ADRESSE);
  // Troisième exemple de la page
  const podium = page.locator('.c-podium').nth(2);
  await expect(podium.locator(':scope > li')).toHaveCount(1);
  const cadre = await boite(podium);
  const colonne = await boite(podium.locator(':scope > li'));

  expect(Math.abs(colonne.x + colonne.width / 2 - (cadre.x + cadre.width / 2))).toBeLessThan(1);
});

test('aucun nom ne déborde et chaque lien offre 44 px de haut', async ({ page }) => {
  await page.goto(ADRESSE);

  const debordements = await page
    .locator('.c-podium__rang')
    .evaluateAll((colonnes) => colonnes.filter((colonne) => colonne.scrollWidth > colonne.clientWidth).length);
  expect(debordements).toBe(0);
  for (const lien of await page.locator('a.c-podium__nom').all()) {
    expect((await boite(lien)).height).toBeGreaterThanOrEqual(44);
  }
});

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

for (const [prefixe, texte, partagee] of [
  ['', 'Joueur non affiché', '1er\u20132e'],
  ['/en', 'Player not shown', '1st\u20132nd'],
] as const) {
  test(`« ${texte} » se lit en entier, à 320 px comme ailleurs`, async ({ page }, info) => {
    for (const largeur of [320, Number(info.project.name)]) {
      await page.setViewportSize({ width: largeur, height: 800 });
      await page.goto(`${prefixe}${ADRESSE}`);
      const noms = page.locator('.c-podium__nom--masque');
      await expect(noms).toHaveCount(4);
      await expect(noms).toHaveText([texte, texte, texte, texte]);
      for (const nom of await noms.all()) expect(await entier(nom)).toBe(true);
      await expect(page.locator('.c-podium__numero [aria-hidden]', { hasText: partagee }).first()).toBeVisible();
      const debordements = await page
        .locator('.c-podium__rang')
        .evaluateAll((colonnes) => colonnes.filter((c) => c.scrollWidth > c.clientWidth).length);
      expect(debordements).toBe(0);
    }
  });
}
