import { expect, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';
import { zonesTropPetites } from '../../outils/zone-tactile';

const ADRESSE = '/demo/composants/c-played-tournaments';
const exemple = (page: Page, cas: string) => page.locator(`[data-cas="${cas}"] .c-played-tournaments`);

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-played-tournaments');
});

test('liens de 44 px, sur le tournoi et sur la team', async ({ page }) => {
  await page.goto(ADRESSE);
  const liens = await exemple(page, 'complet').getByRole('link').all();

  expect(liens.length).toBeGreaterThan(2);
  expect(await zonesTropPetites(liens)).toEqual([]);
});

test('empilé sous 768 px, date et statut à droite au-delà', async ({ page }) => {
  await page.goto(ADRESSE);
  const ligne = exemple(page, 'complet').locator('li').first();
  const tournoi = (await ligne.locator('.c-played-tournaments__tournoi').boundingBox())!;
  const quand = (await ligne.locator('.c-played-tournaments__quand').boundingBox())!;

  if (page.viewportSize()!.width < 768) expect(quand.y).toBeGreaterThanOrEqual(tournoi.y + tournoi.height - 1);
  else expect(quand.x).toBeGreaterThanOrEqual(tournoi.x + tournoi.width - 1);
});

test('une date ne se coupe pas', async ({ page }) => {
  await page.goto(ADRESSE);
  const dates = page.locator('.c-played-tournaments time');

  expect(await dates.count()).toBeGreaterThan(3);
  expect(await dates.evaluateAll((t) => t.filter((e) => e.getClientRects().length > 1).length)).toBe(0);
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('les liens sont là, ou le nom seul', async ({ page }) => {
    await page.goto(ADRESSE);

    await expect(exemple(page, 'complet').getByRole('link').first()).toHaveAttribute('href', '/demo/composants');
    await expect(exemple(page, 'sans-liens').locator('li').first()).toBeVisible();
    await expect(exemple(page, 'sans-liens').getByRole('link')).toHaveCount(0);
  });
});

test('un nom de 120 caractères sans espace ne déborde pas', async ({ page }) => {
  await page.goto(ADRESSE);
  const nom = exemple(page, 'long').locator('.c-played-tournaments__nom').first();

  expect((await nom.textContent())!).toHaveLength(120);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(
    0,
  );
});
