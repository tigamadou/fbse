import { expect, type Locator, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';
import { zonesTropPetites } from '../../outils/zone-tactile';

const ADRESSE = '/demo/composants/c-match-row';

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-match-row');
});

test('le vainqueur se lit par la graisse, jamais par la couleur', async ({ page }) => {
  await page.goto(ADRESSE);

  // Première ligne : vainqueur à gauche ; seconde : à droite
  for (const [rang, camp] of [
    [0, 1],
    [1, 2],
  ] as const) {
    const ligne = page.locator('.c-match-row').nth(rang);
    const vainqueur = ligne.locator('.is-winner');
    const perdant = ligne.locator('.is-loser');

    await expect(vainqueur).toHaveClass(new RegExp(`c-match-row__camp--${camp}\\b`));
    await expect(vainqueur).toHaveCSS('font-weight', '700');
    await expect(vainqueur).toHaveCSS('color', 'rgb(20, 20, 20)');
    await expect(perdant).toHaveCSS('font-weight', '400');
    await expect(perdant).toHaveCSS('color', 'rgb(106, 106, 106)');
  }
});

test('des noms longs ne débordent pas à la largeur courante', async ({ page }) => {
  await page.goto(ADRESSE);

  const debordements = await page
    .locator('.c-match-row')
    .evaluateAll((lignes) => lignes.filter((ligne) => ligne.scrollWidth > ligne.clientWidth).length);

  expect(debordements).toBe(0);
});

test('dans un parent commun, seule la dernière ligne n’a pas de filet', async ({ page }) => {
  await page.goto(ADRESSE);
  const lignes = page.locator('.c-match-row');

  await expect(lignes.nth(0)).toHaveCSS('border-bottom-width', '1px');
  await expect(lignes.nth(1)).toHaveCSS('border-bottom-width', '0px');
});

test('en liste, une ligne par élément, seule la dernière n’a pas de filet', async ({ page }) => {
  await page.goto(ADRESSE);
  const lignes = page.locator('li > .c-match-row');

  await expect(lignes).toHaveCount(3);
  await expect(lignes.nth(0)).toHaveCSS('border-bottom-width', '1px');
  await expect(lignes.nth(1)).toHaveCSS('border-bottom-width', '1px');
  await expect(lignes.nth(2)).toHaveCSS('border-bottom-width', '0px');
});

/** Donne à un exemple la largeur voulue, quel que soit l'écran, et rend ses lignes. */
async function lignesLarges(page: Page, exemple: number, largeur: number): Promise<Locator> {
  const section = page.locator('.c-demo__exemple').nth(exemple);
  await section.evaluate((element, px) => (element.style.width = `${px}px`), largeur);
  return section.locator('.c-match-row');
}

const boite = async (element: Locator) => (await element.boundingBox())!;

const lignesDeTexte = (element: Locator) =>
  element.evaluate((noeud) => {
    const etendue = document.createRange();
    etendue.selectNodeContents(noeud);
    return etendue.getClientRects().length;
  });

for (const largeur of [300, 319]) {
  test(`conteneur de ${largeur} px : l’heure au-dessus, les noms d’un seul tenant`, async ({ page }) => {
    await page.goto(ADRESSE);
    const lignes = await lignesLarges(page, 0, largeur);

    for (const [rang, noms] of [
      [0, ['Kpakpato', 'Ayaba']],
      [1, ['Zangbéto', 'Mawuena']],
    ] as const) {
      const ligne = lignes.nth(rang);
      const camps = ligne.locator('.c-match-row__camp');
      await expect(camps).toHaveText([...noms]);
      const heure = await boite(ligne.locator('.c-match-row__heure'));
      const [gauche, score, droite] = await Promise.all(
        [camps.nth(0), ligne.locator('.c-match-row__score'), camps.nth(1)].map(boite),
      );

      expect(await lignesDeTexte(camps.nth(0))).toBe(1);
      expect(await lignesDeTexte(camps.nth(1))).toBe(1);
      expect(heure.y + heure.height).toBeLessThanOrEqual(gauche!.y);
      expect(gauche!.x + gauche!.width).toBeLessThanOrEqual(score!.x);
      expect(score!.x + score!.width).toBeLessThanOrEqual(droite!.x);
      expect(Math.abs(gauche!.width - droite!.width)).toBeLessThan(1);
    }
  });
}

test('conteneur de 320 px : l’heure reste sur la ligne des camps', async ({ page }) => {
  await page.goto(ADRESSE);
  const ligne = (await lignesLarges(page, 0, 320)).first();
  const heure = await boite(ligne.locator('.c-match-row__heure'));
  const camp = await boite(ligne.locator('.c-match-row__camp--1'));

  expect(heure.x + heure.width).toBeLessThanOrEqual(camp.x);
  expect(Math.abs(heure.y + heure.height / 2 - (camp.y + camp.height / 2))).toBeLessThan(2);
});

test('conteneur étroit : « Direct » passe aussi au-dessus des camps', async ({ page }) => {
  await page.goto(ADRESSE);
  const ligne = (await lignesLarges(page, 2, 300)).first();
  const direct = await boite(ligne.locator('.c-match-row__direct'));

  expect(direct.y + direct.height).toBeLessThanOrEqual((await boite(ligne.locator('.c-match-row__camp--1'))).y);
});

test('conteneur étroit : sans heure, aucune ligne vide', async ({ page }) => {
  await page.goto(ADRESSE);
  const ligne = (await lignesLarges(page, 4, 300)).first();

  await expect(ligne.locator('.c-match-row__heure')).toBeHidden();
});

test('conteneur étroit : un mot trop long est coupé sans déborder', async ({ page }) => {
  await page.goto(ADRESSE);
  const ligne = (await lignesLarges(page, 5, 300)).nth(1);

  expect(await lignesDeTexte(ligne.locator('.c-match-row__camp--1'))).toBeGreaterThan(1);
  expect(await ligne.evaluate((element) => element.scrollWidth - element.clientWidth)).toBe(0);
});

/** Place la première ligne dans un élément de rangée flex, dimensionné par son contenu, et rend les deux largeurs. */
const dansUneRangee = (page: Page) =>
  page
    .locator('.c-match-row')
    .first()
    .evaluate((ligne) => {
      const rangee = document.createElement('div');
      const cellule = document.createElement('div');
      rangee.style.display = 'flex';
      ligne.before(rangee);
      rangee.append(cellule);
      cellule.append(ligne);
      return { rangee: rangee.clientWidth, ligne: ligne.getBoundingClientRect().width };
    });

test('dans un parent dimensionné par son contenu, la ligne prend 320 px', async ({ page }) => {
  await page.goto(ADRESSE);

  expect((await dansUneRangee(page)).ligne).toBe(320);
});

test('sur un écran de 320 px, ce parent ne fait pas déborder la page', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto(ADRESSE);

  const { rangee, ligne } = await dansUneRangee(page);

  expect(ligne).toBeGreaterThan(0);
  expect(ligne).toBeLessThanOrEqual(rangee);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(
    0,
  );
});

test('le lien du contexte couvre la ligne : au doigt, au clavier et sans déborder', async ({ page }) => {
  await page.goto(ADRESSE);
  const liens = await page.locator('.c-match-row__lien').all();

  expect(liens).toHaveLength(3);
  expect(await zonesTropPetites(liens)).toEqual([]);

  const lien = page.getByRole('link', { name: /^M28 · BO5 · 04\.10\.2026 ?, Kpakpato contre Ayaba$/ });
  const ligne = page.locator('.c-match-row', { has: lien });
  // La zone va jusqu'au bas de la ligne, sous les camps et la mention
  const boiteLigne = await boite(ligne);
  await lien.scrollIntoViewIfNeeded();
  const vise = await lien.evaluate((a) => {
    const { left, bottom } = a.closest('.c-match-row')!.getBoundingClientRect();
    return a.contains(document.elementFromPoint(left + 4, bottom - 4));
  });
  expect(vise).toBe(true);
  expect(boiteLigne.height).toBeGreaterThanOrEqual(56);

  await lien.focus();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  await expect(lien).toBeFocused();
  const contour = await lien.evaluate((a) => getComputedStyle(a, '::after').outlineStyle);
  expect(contour).toBe('solid');
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('le match reste un lien', async ({ page }) => {
    await page.goto(ADRESSE);

    await expect(page.locator('.c-match-row__lien').first()).toHaveAttribute('href', `${ADRESSE}?match=28`);
  });
});
