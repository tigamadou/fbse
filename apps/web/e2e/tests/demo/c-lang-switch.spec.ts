import { expect, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';
import { zonesTropPetites } from '../../outils/zone-tactile';

const ADRESSE = '/demo/composants/c-lang-switch';

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-lang-switch');
});

test('FR et EN offrent au moins 44 px sur 44 au doigt, sur fond clair et sombre', async ({ page }) => {
  await page.goto(ADRESSE);
  const liens = await page.locator('.c-lang-switch__lien:visible').all();

  expect(liens).toHaveLength(4);
  expect(await zonesTropPetites(liens)).toEqual([]);
});

test('aucune erreur d’hydratation, paramètres gardés d’une langue à l’autre', async ({ page }) => {
  const erreurs: string[] = [];
  page.on('console', (message) => {
    if (/hydrat/i.test(message.text())) erreurs.push(message.text());
  });
  page.on('pageerror', (erreur) => erreurs.push(erreur.message));

  await page.goto(`${ADRESSE}?a=1`);
  await page.getByRole('link', { name: 'EN – English' }).first().click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page).toHaveURL(new RegExp(`/en${ADRESSE}\\?a=1$`));

  await page.getByRole('link', { name: 'FR – Français' }).first().click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
  await expect(page).toHaveURL(new RegExp(`${ADRESSE}\\?a=1$`));
  expect(erreurs).toEqual([]);
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('le serveur rend déjà les paramètres', async ({ page }) => {
    await page.goto(`${ADRESSE}?a=1`);

    await expect(page.getByRole('link', { name: 'EN – English' }).first()).toHaveAttribute('href', `/en${ADRESSE}?a=1`);
  });
});
