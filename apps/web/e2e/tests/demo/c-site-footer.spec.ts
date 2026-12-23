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

test('à toutes les largeurs, chaque lien du pied offre au moins 44 px sur 44 au doigt', async ({ page }) => {
  for (const width of [375, 768, 1024, 1279, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(ADRESSE);
    const liens = await pied(page).locator('a:visible').all();

    // Les liens des colonnes, les quatre réseaux, FR et EN
    expect(liens.length).toBeGreaterThan(16);
    expect(await zonesTropPetites(liens), `à ${width} px`).toEqual([]);
  }
});

test('à 1280, 1440 et 1920 px, les liens d’une colonne ne se recouvrent pas', async ({ page }) => {
  for (const width of [1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(ADRESSE);

    for (const colonne of await pied(page).locator('.c-site-footer__colonne').all()) {
      const boites = await Promise.all(
        (await colonne.getByRole('link').all()).map(async (lien) => (await lien.boundingBox())!),
      );
      for (const [rang, boite] of boites.entries()) {
        expect(boite.height, `à ${width} px`).toBeGreaterThanOrEqual(44);
        const precedente = boites[rang - 1];
        if (precedente) expect(boite.y).toBeGreaterThanOrEqual(precedente.y + precedente.height);
      }
    }
  }
});
