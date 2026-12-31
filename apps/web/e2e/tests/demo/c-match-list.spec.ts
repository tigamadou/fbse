import { expect, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';
import { zonesTropPetites } from '../../outils/zone-tactile';

const ADRESSE = '/demo/composants/c-match-list';
const lignes = (page: Page, cas = 'tournoi') => page.locator(`[data-cas="${cas}"] .c-match-row`);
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
        // Le lien d’une ligne la couvre d’un voile transparent : ce n’est pas un recouvrement
        const ligne = parent.closest('.c-match-row');
        const voit = (x: number) => {
          const vu = document.elementFromPoint(x, top + height / 2);
          return parent.contains(vu) || (!!vu?.matches('.c-match-row__lien') && vu.closest('.c-match-row') === ligne);
        };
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
  await verifierDemo(page, info, 'c-match-list');
});

test('chaque ligne est un lien de 44 px au moins, parcouru au clavier', async ({ page }) => {
  await page.goto(ADRESSE);
  const liens = lignes(page).getByRole('link');

  await expect(liens).toHaveCount(10);
  expect(await zonesTropPetites(await liens.all())).toEqual([]);
  await liens.first().focus();
  await page.keyboard.press('Tab');
  await expect(liens.nth(1)).toBeFocused();
  // Le contour est celui de la ligne entière, et le navigateur l'amène à l'écran
  expect(await liens.nth(1).evaluate((a) => getComputedStyle(a, '::after').outlineStyle)).toBe('solid');
  await expect(liens.nth(1)).toBeInViewport();
});

test('seule la dernière ligne de la liste n’a pas de filet', async ({ page }) => {
  await page.goto(ADRESSE);

  for (let i = 0; i < 9; i += 1) await expect(lignes(page).nth(i)).toHaveCSS('border-bottom-width', '1px');
  await expect(lignes(page).nth(9)).toHaveCSS('border-bottom-width', '0px');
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
      const { lues, coupees } = await mentionsCoupees(page, mention);

      expect(coupees).toEqual([]);
      expect(lues).toBeGreaterThanOrEqual(8);
      expect(await debordement(page)).toBe(0);
    });
  }
}

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('les matchs restent des liens', async ({ page }) => {
    await page.goto(ADRESSE);

    await expect(lignes(page).getByRole('link').first()).toHaveAttribute('href', `${ADRESSE}?match=29`);
  });
});
