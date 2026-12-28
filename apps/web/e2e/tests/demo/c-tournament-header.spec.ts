import { expect, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';
import { zonesTropPetites } from '../../outils/zone-tactile';

const ADRESSE = '/demo/composants/c-tournament-header';
const exemple = (page: Page, cas = 'complet') => page.locator(`[data-cas="${cas}"] .c-tournament-header`);
const lieu = (page: Page) => exemple(page).getByRole('link', { name: 'Cyber Lagune, Cotonou' });
const organisateur = (page: Page) => exemple(page).getByRole('link', { name: 'Club fictif de la Lagune' });
const partager = (page: Page) => exemple(page).getByRole('button', { name: 'Partager' });
const agenda = (page: Page) => exemple(page).getByRole('link', { name: 'Ajouter à mon agenda' });

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-tournament-header');
});

test('les liens et les actions offrent au moins 44 px au doigt', async ({ page }) => {
  await page.goto(ADRESSE);

  expect(await zonesTropPetites([lieu(page), organisateur(page), partager(page), agenda(page)])).toEqual([]);
});

test('au clavier : le lieu, l’organisateur puis les actions', async ({ page }) => {
  await page.goto(ADRESSE);
  await lieu(page).focus();
  for (const suivant of [organisateur(page), partager(page), agenda(page)]) {
    await page.keyboard.press('Tab');
    await expect(suivant).toBeFocused();
  }
});

test('les actions se partagent la largeur, à droite des faits dès 1024 px', async ({ page }) => {
  await page.goto(ADRESSE);
  const gauche = (await partager(page).boundingBox())!;
  const droite = (await agenda(page).boundingBox())!;
  const faits = (await exemple(page).locator('dl').boundingBox())!;

  expect(Math.abs(gauche.width - droite.width)).toBeLessThan(1);
  expect(droite.y).toBe(gauche.y);
  if (page.viewportSize()!.width >= 1024) expect(gauche.x).toBeGreaterThanOrEqual(faits.x + faits.width);
  else expect(gauche.y).toBeGreaterThanOrEqual(faits.y + faits.height);
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('le lieu, l’organisateur et l’agenda sont des liens', async ({ page }) => {
    await page.goto(ADRESSE);

    for (const lien of [lieu(page), organisateur(page), agenda(page)]) await expect(lien).toBeVisible();
  });
});
