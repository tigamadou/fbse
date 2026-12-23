import { expect, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';
import { zonesTropPetites } from '../../outils/zone-tactile';

const ADRESSE = '/demo/composants/c-site-footer';

// Le premier pied de la page est le complet ; le suivant, dans un exemple, suit le registre réel
const pied = (page: Page) => page.locator('footer.c-site-footer').first();
const boites = async (page: Page) => {
  const blocs = await pied(page).locator('.c-site-footer__colonnes > *').all();
  return Promise.all(blocs.map(async (bloc) => (await bloc.boundingBox())!));
};

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-site-footer');
  await page.goto(ADRESSE);
  await pied(page).screenshot({ path: `resultats/captures/site-footer-${info.project.name}.png` });
});

test('à 375 px, la marque puis deux colonnes par ligne', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(ADRESSE);

  const [marque, federation, competitions, base, legal] = await boites(page);
  expect(marque.width).toBeGreaterThan(federation.width * 2);
  expect(competitions.y).toBe(federation.y);
  expect(legal.y).toBe(base.y);
  expect(base.y).toBeGreaterThan(federation.y);
});

test('à 1440 px, cinq blocs sur une ligne', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(ADRESSE);

  const blocs = await boites(page);
  expect(blocs).toHaveLength(5);
  expect(new Set(blocs.map((bloc) => bloc.y)).size).toBe(1);
});

test('aucun débordement à 768, 1024, 1279 et 1280 px en FR et en EN', async ({ page }) => {
  for (const adresse of [ADRESSE, `/en${ADRESSE}`]) {
    for (const width of [768, 1024, 1279, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(adresse);

      const debordement = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(debordement, `${adresse} à ${width}`).toBe(0);
    }
  }
});

test('le focus d’un lien est un anneau blanc', async ({ page }) => {
  await page.goto(ADRESSE);
  // Le premier arrêt clavier de la page est le premier lien du pied
  await page.keyboard.press('Tab');
  const premier = pied(page).getByRole('link').first();

  await expect(premier).toBeFocused();
  await expect(premier).toHaveCSS('outline-style', 'solid');
  await expect(premier).toHaveCSS('outline-color', 'rgb(255, 255, 255)');
});

// À partir de 1280 px, les liens des colonnes mesurent 24 px de haut, comme la capture : écart signalé dans l'issue 46
test('sous 1280 px, chaque lien du pied offre au moins 44 px sur 44 au doigt', async ({ page }) => {
  for (const width of [375, 768, 1024, 1279]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(ADRESSE);
    const liens = await pied(page).locator('a:visible').all();

    // Les liens des colonnes, les quatre réseaux, FR et EN
    expect(liens.length).toBeGreaterThan(16);
    expect(await zonesTropPetites(liens), `à ${width} px`).toEqual([]);
  }
});

test('à partir de 1280 px, les réseaux et FR / EN du pied offrent au moins 44 px sur 44', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(ADRESSE);
  const liens = await pied(page).locator('.c-site-footer__bas a').all();

  expect(liens).toHaveLength(6);
  expect(await zonesTropPetites(liens)).toEqual([]);
});
