import { expect, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';
import { zonesTropPetites } from '../../outils/zone-tactile';

const ADRESSE = '/demo/composants/c-alphabet-index';

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-alphabet-index');
});

test('sous 1024 px, la rangée défile sans faire déborder la page', async ({ page }) => {
  test.skip(page.viewportSize()!.width !== 375, 'La rangée ne déborde qu’en mobile');
  await page.goto(ADRESSE);
  const rangee = page.locator('.c-alphabet-index ul');

  expect(await rangee.evaluate((ul) => ul.scrollWidth - ul.clientWidth)).toBeGreaterThan(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(
    0,
  );
});

test('au clavier, atteindre Z le fait entrer dans l’écran', async ({ page }) => {
  await page.goto(ADRESSE);
  const z = page.getByRole('link', { name: 'Z', exact: true });
  await page.getByRole('link', { name: 'T', exact: true }).focus();
  await page.keyboard.press('Tab');

  await expect(z).toBeFocused();
  await expect(z).toBeInViewport({ ratio: 1 });
});

test('à partir de 1024 px, les lettres sont empilées', async ({ page }) => {
  test.skip(page.viewportSize()!.width < 1024, 'Rangée sous 1024 px');
  await page.goto(ADRESSE);
  const hauteurs = await page
    .locator('.c-alphabet-index__lettre')
    .evaluateAll((lettres) => lettres.map((lettre) => lettre.getBoundingClientRect().y));

  expect(hauteurs).toHaveLength(27);
  expect(hauteurs).toEqual([...hauteurs].sort((a, b) => a - b));
  expect(new Set(hauteurs).size).toBe(27);
});

test('chaque lien offre au moins 44 × 44 px', async ({ page }) => {
  await page.goto(ADRESSE);
  const liens = await page.locator('a.c-alphabet-index__lettre').all();

  expect(liens).toHaveLength(15);
  expect(await zonesTropPetites(liens)).toEqual([]);
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('une lettre s’ajoute à l’adresse, puis se retire', async ({ page }) => {
    await page.goto(`${ADRESSE}?jeu=a`);
    await page.getByRole('link', { name: 'S', exact: true }).click();
    await expect(page).toHaveURL(`${ADRESSE}?jeu=a&lettre=S`);

    await page.getByRole('link', { name: 'Retirer la lettre S' }).click();
    await expect(page).toHaveURL(`${ADRESSE}?jeu=a`);
  });
});
