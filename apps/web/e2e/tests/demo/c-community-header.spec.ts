import { expect, type Locator, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';
import { attendreHydratation } from '../../outils/hydratation';
import { zonesTropPetites } from '../../outils/zone-tactile';

const ADRESSE = '/demo/composants/c-community-header';
const exemple = (page: Page, cas = 'complet') => page.locator(`[data-cas="${cas}"] .c-community-header`);
const boite = async (cible: Locator) => (await cible.boundingBox())!;
const lieu = (page: Page) => exemple(page).locator('.c-community-header__lien');
const jonctions = (page: Page) => exemple(page).locator('.c-join-links__lien');
const partager = (page: Page) => exemple(page).getByRole('link', { name: 'Partager' });

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-community-header');
});

test('« Rejoindre » suit le nom ; à partir de 1024 px, à droite de l’identité', async ({ page }) => {
  await page.goto(ADRESSE);
  const titre = await boite(exemple(page).locator('h1'));
  const premier = await boite(jonctions(page).first());
  const identite = await boite(exemple(page).locator('.c-community-header__identite'));
  const presentation = await boite(exemple(page).locator('.c-community-header__presentation'));
  const encadre = await boite(exemple(page).locator('.c-community-header__rejoindre'));

  if (page.viewportSize()!.width < 1024) {
    expect(premier.y).toBeGreaterThanOrEqual(titre.y + titre.height);
    expect(premier.y + premier.height).toBeLessThanOrEqual(presentation.y);
  } else {
    expect(encadre.x).toBeGreaterThanOrEqual(identite.x + identite.width);
    expect(encadre.width).toBe(380);
    expect(presentation.x + presentation.width).toBeLessThanOrEqual(encadre.x);
  }
});

test('au clavier : le lieu habituel, puis les liens pour rejoindre, puis Partager', async ({ page }) => {
  await page.goto(ADRESSE);
  await lieu(page).focus();

  for (const suivant of [jonctions(page).nth(0), jonctions(page).nth(1), jonctions(page).nth(2), partager(page)]) {
    await page.keyboard.press('Tab');
    await expect(suivant).toBeFocused();
  }
});

test('sans encadré, une seule colonne', async ({ page }) => {
  await page.goto(ADRESSE);
  const minimal = exemple(page, 'minimal');

  await expect(minimal.locator('.c-community-header__rejoindre')).toHaveCount(0);
  await expect(minimal.locator('.c-community-header__contenu')).toHaveCSS('grid-template-areas', 'none');
});

test('le nom garde sa casse et le lien du lieu fait 44 px', async ({ page }) => {
  await page.goto(ADRESSE);

  await expect(exemple(page).locator('h1')).toHaveCSS('text-transform', 'none');
  expect(await zonesTropPetites([lieu(page)])).toEqual([]);
});

test('un sigle de six lettres larges tient dans le rond', async ({ page }) => {
  await page.goto(ADRESSE);
  await page.evaluate(() => document.fonts.ready);

  const mesure = await exemple(page, 'long')
    .locator('.c-community-header__repli')
    .evaluate((repli) => {
      const plage = document.createRange();
      plage.selectNodeContents(repli);
      const rayon = repli.parentElement!.getBoundingClientRect().width / 2;
      const capitale = parseFloat(getComputedStyle(repli).fontSize) * 0.35;
      return {
        sigle: repli.textContent,
        texte: plage.getBoundingClientRect().width,
        lignes: new Set(Array.from(plage.getClientRects()).map(({ top }) => Math.round(top))).size,
        place: 2 * Math.sqrt(rayon ** 2 - capitale ** 2),
      };
    });

  expect(mesure.sigle).toBe('MMMMMM');
  expect(mesure.lignes, JSON.stringify(mesure)).toBe(1);
  expect(mesure.texte, JSON.stringify(mesure)).toBeLessThanOrEqual(mesure.place);
});

for (const [prefixe, nom] of [
  ['', 'Signaler un lien'],
  ['/en', 'Report a link'],
] as const) {
  test(`« ${nom} » tient sur une ligne`, async ({ page }) => {
    await page.goto(`${prefixe}${ADRESSE}`);
    await page.evaluate(() => document.fonts.ready);

    const lignes = await exemple(page)
      .getByRole('link', { name: nom })
      .evaluate((lien) => {
        const plage = document.createRange();
        plage.selectNodeContents(lien);
        return new Set(Array.from(plage.getClientRects()).map(({ top }) => Math.round(top))).size;
      });

    expect(lignes).toBe(1);
  });
}

test('le style du titre « Rejoindre » n’atteint pas celui du panneau de partage', async ({ page }) => {
  await page.goto(ADRESSE);
  await attendreHydratation(partager(page));
  await partager(page).click();
  await expect(exemple(page).getByRole('dialog')).toBeVisible();

  /** Sélecteurs de l'en-tête visant un « h2 » qui atteignent ce titre. */
  const regles = (titre: Locator) =>
    titre.evaluate((element) => {
      const atteintes: string[] = [];
      const parcourir = (liste: CSSRuleList) => {
        for (const regle of Array.from(liste)) {
          if (
            regle instanceof CSSStyleRule &&
            /c-community-header__rejoindre.*h2/.test(regle.selectorText) &&
            element.matches(regle.selectorText)
          )
            atteintes.push(regle.selectorText);
          if ('cssRules' in regle) parcourir((regle as CSSGroupingRule).cssRules);
        }
      };
      for (const feuille of Array.from(document.styleSheets)) parcourir(feuille.cssRules);
      return atteintes;
    });

  // Témoin : le titre posé par la page reçoit bien la règle
  expect(await regles(exemple(page).locator('.c-community-header__rejoindre > h2'))).not.toEqual([]);
  expect(await regles(exemple(page).locator('dialog h2'))).toEqual([]);
});
