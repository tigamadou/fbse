import { expect, type Locator, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';

const ADRESSE = '/demo/composants/c-game-scores';
const tableau = (page: Page, cas = 'complet') => page.locator(`[data-cas="${cas}"] .c-game-scores`).first();
const debordement = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

/** Les « mention » visibles qui ne se lisent pas en entier : mot brisé, texte hors de sa place ou recouvert. */
const mentionsCoupees = (page: Page, mention: string) =>
  page.locator('main').evaluate((main, m) => {
    const marcheur = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
    const coupees: string[] = [];
    let lues = 0;
    for (let noeud = marcheur.nextNode(); noeud; noeud = marcheur.nextNode()) {
      const debut = noeud.textContent!.indexOf(m);
      const parent = noeud.parentElement!;
      if (debut < 0 || parent.closest('.u-sr-only, h1, h2')) continue;
      let cache = false;
      for (let e: Element | null = parent; e && e !== main; e = e.parentElement)
        cache ||= getComputedStyle(e).clipPath !== 'none';
      if (cache) continue;
      lues += 1;
      parent.scrollIntoView({ block: 'center' });
      const ou = `${parent.className} : ${noeud.textContent}`;
      let position = debut;
      for (const mot of m.split(' ')) {
        const etendue = document.createRange();
        etendue.setStart(noeud, position);
        etendue.setEnd(noeud, position + mot.length);
        position += mot.length + 1;
        const boites = Array.from(etendue.getClientRects());
        if (boites.length !== 1) coupees.push(`${ou} : « ${mot} » brisé`);
        const { left, right, top, height } = boites[0]!;
        const voit = (x: number) => parent.contains(document.elementFromPoint(x, top + height / 2));
        if (!voit(left + 1) || !voit(right - 1)) coupees.push(`${ou} : « ${mot} » recouvert ou hors de l’écran`);
        for (let e: Element | null = parent; e && e !== main; e = e.parentElement) {
          const cadre = e.getBoundingClientRect();
          if (getComputedStyle(e).overflowX !== 'visible' && (left < cadre.left - 1 || right > cadre.right + 1))
            coupees.push(`${ou} : « ${mot} » rogné`);
        }
      }
    }
    return { lues, coupees };
  }, mention);

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-game-scores');
});

test('le tableau garde ses rôles, en grille comme en colonnes', async ({ page }) => {
  await page.goto(ADRESSE);
  const table = page.getByRole('table', { name: 'Manche par manche' }).first();

  await expect(table.getByRole('row')).toHaveCount(6);
  await expect(table.getByRole('columnheader')).toHaveCount(5);
  await expect(table.getByRole('rowheader').first()).toHaveText('Manche 1');
  await expect(table.getByRole('cell')).toHaveCount(20);
});

test('sous md, la manche à gauche, le gagnant sous les personnages, le score à droite', async ({ page }, info) => {
  test.skip(info.project.name !== '375', 'Disposition du mobile');
  await page.goto(ADRESSE);
  const ligne = tableau(page).getByRole('row').nth(1);
  const [manche, a, b, score, gagnant] = await ligne
    .locator(':scope > *')
    .evaluateAll((cases) => cases.map((c) => c.getBoundingClientRect().toJSON() as DOMRect));

  expect(manche!.right).toBeLessThanOrEqual(a!.left);
  expect(a!.right).toBeLessThanOrEqual(b!.left);
  expect(gagnant!.top).toBeGreaterThanOrEqual(a!.bottom);
  expect(gagnant!.left).toBe(a!.left);
  expect(score!.left).toBeGreaterThanOrEqual(b!.right);
});

test('le personnage et le nom du gagnant se lisent par la graisse', async ({ page }, info) => {
  await page.goto(ADRESSE);
  await expect(tableau(page).locator('.c-game-scores__gagnant[role="cell"]').first()).toHaveCSS('font-weight', '700');
  if (Number(info.project.name) >= 768) {
    await expect(tableau(page).locator('.c-game-scores__personnage.is-winner').first()).toHaveCSS('font-weight', '700');
  }
});

for (const [prefixe, mention] of [
  ['', 'Joueur non affiché'],
  ['/en', 'Player not shown'],
] as const) {
  for (const largeur of [320, 375, 768]) {
    test(`à ${largeur} px, « ${mention} » se lit en entier`, async ({ page }, info) => {
      test.skip(info.project.name !== '375', 'La largeur est posée par le test');
      await page.setViewportSize({ width: largeur, height: 800 });
      await page.goto(`${prefixe}${ADRESSE}`);
      const { lues, coupees } = await mentionsCoupees(page, mention);

      expect(coupees).toEqual([]);
      expect(lues).toBeGreaterThanOrEqual(3);
      expect(await debordement(page)).toBe(0);
    });
  }
}

const boites = (ligne: Locator) =>
  ligne.locator(':scope > *').evaluateAll((cases) => cases.map((c) => c.getBoundingClientRect().toJSON() as DOMRect));
const milieu = (boite: DOMRect) => boite.top + boite.height / 2;

test('sous md, la manche et le score sont centrés sur les deux lignes', async ({ page }, info) => {
  test.skip(info.project.name !== '375', 'Disposition du mobile');
  await page.goto(ADRESSE);
  const [manche, a, , score, gagnant] = await boites(tableau(page).getByRole('row').nth(1));
  const centre = (a!.top + gagnant!.bottom) / 2;

  expect(Math.abs(milieu(manche!) - centre)).toBeLessThanOrEqual(1);
  expect(Math.abs(milieu(score!) - centre)).toBeLessThanOrEqual(1);
});

test('dès md sans personnages, score et gagnant se partagent la place, score centré', async ({ page }, info) => {
  test.skip(Number(info.project.name) < 768, 'Tableau en colonnes');
  await page.goto(ADRESSE);
  const ligne = tableau(page, 'sansPersonnages').getByRole('row').nth(1);
  const [, score, gagnant] = await boites(ligne);

  expect(Math.abs(score!.width - gagnant!.width)).toBeLessThanOrEqual(1);
  await expect(ligne.locator('.c-game-scores__score')).toHaveCSS('text-align', 'center');
});
