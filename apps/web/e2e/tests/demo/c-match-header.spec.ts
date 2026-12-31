import { expect, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';
import { zonesTropPetites } from '../../outils/zone-tactile';

const ADRESSE = '/demo/composants/c-match-header';
const cas = (page: Page, nom: string) => page.locator(`[data-cas="${nom}"] .c-match-header`).first();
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
  await verifierDemo(page, info, 'c-match-header');
});

test('le vainqueur se lit par la graisse : 700 contre 400, noms et chiffres', async ({ page }) => {
  await page.goto(ADRESSE);
  const termine = cas(page, 'termine');

  for (const element of ['nom', 'chiffre']) {
    await expect(
      termine.locator(`.is-winner .c-match-header__${element}, .c-match-header__${element}.is-winner`),
    ).toHaveCSS('font-weight', '700');
    await expect(
      termine.locator(`.is-loser .c-match-header__${element}, .c-match-header__${element}.is-loser`),
    ).toHaveCSS('font-weight', '400');
  }
});

test('le camp nommé est un lien au clavier, d’au moins 44 px', async ({ page }) => {
  await page.goto(ADRESSE);
  const liens = cas(page, 'termine').getByRole('link');

  await expect(liens).toHaveCount(2);
  expect(await zonesTropPetites(await liens.all())).toEqual([]);
  await liens.first().focus();
  await page.keyboard.press('Tab');
  await expect(liens.nth(1)).toBeFocused();
  await expect(liens.nth(1)).not.toHaveCSS('outline-style', 'none');
});

test('les avatars restent côte à côte, de part et d’autre du score', async ({ page }) => {
  await page.goto(ADRESSE);
  const [a, b] = await cas(page, 'termine')
    .locator('.c-match-header__avatar')
    .evaluateAll((avatars) => avatars.map((e) => e.getBoundingClientRect().toJSON() as DOMRect));
  const score = (await cas(page, 'termine').locator('.c-match-header__score').boundingBox())!;

  expect(a!.y).toBe(b!.y);
  expect(a!.right).toBeLessThanOrEqual(score.x);
  expect(b!.left).toBeGreaterThanOrEqual(score.x + score.width);
});

for (const [prefixe, mention] of [
  ['', 'Joueur non affiché'],
  ['/en', 'Player not shown'],
] as const) {
  for (const largeur of [320, 375]) {
    test(`à ${largeur} px, « ${mention} » se lit en entier, forfait et date longue compris`, async ({ page }, info) => {
      test.skip(info.project.name !== '375', 'La largeur est posée par le test');
      await page.setViewportSize({ width: largeur, height: 800 });
      await page.goto(`${prefixe}${ADRESSE}`);

      expect(await mentionsCoupees(page, mention)).toEqual({ lues: 5, coupees: [] });
      expect(await debordement(page)).toBe(0);
    });
  }
}

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('les camps restent des liens', async ({ page }) => {
    await page.goto(ADRESSE);

    await expect(cas(page, 'termine').getByRole('link').first()).toHaveAttribute(
      'href',
      `${ADRESSE}?participant=kpakpato`,
    );
  });
});
