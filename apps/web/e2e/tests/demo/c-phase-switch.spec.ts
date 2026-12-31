import { expect, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';
import { zonesTropPetites } from '../../outils/zone-tactile';

const ADRESSE = '/demo/composants/c-phase-switch';
const exemple = (page: Page, cas = 'complet') => page.locator(`[data-cas="${cas}"] .c-phase-switch`);

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-phase-switch');
});

test('chaque choix offre au moins 44 px au doigt', async ({ page }) => {
  await page.goto(ADRESSE);
  const liens = await exemple(page).getByRole('link').all();

  expect(liens).toHaveLength(5);
  expect(await zonesTropPetites(liens)).toEqual([]);
});

test('au clavier, chaque choix vient à l’écran sans débordement de la page', async ({ page }) => {
  await page.goto(`/en${ADRESSE}`);
  const liens = await exemple(page).getByRole('link').all();

  await liens[0]!.focus();
  for (const [rang, lien] of liens.entries()) {
    if (rang > 0) await page.keyboard.press('Tab');
    await expect(lien).toBeFocused();
    await expect(lien).toBeInViewport({ ratio: 1 });
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(
    0,
  );
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('les liens choisissent le jeu et la phase', async ({ page }) => {
    await page.goto(ADRESSE);
    await exemple(page).getByRole('link', { name: 'Élimination double' }).click();

    await expect(page).toHaveURL(`${ADRESSE}?jeu=tekken-8&phase=3`);
    await expect(exemple(page).getByRole('link', { name: 'Élimination double' })).toHaveAttribute(
      'aria-current',
      'true',
    );
    await exemple(page).getByRole('link', { name: 'FC 26' }).click();
    await expect(page).toHaveURL(`${ADRESSE}?jeu=fc-26&phase=0`);
  });
});
