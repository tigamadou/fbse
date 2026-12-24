import { expect, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';
import { zonesTropPetites } from '../../outils/zone-tactile';

const ADRESSE = '/demo/composants/c-accordion';

/** Le premier exemple : trois questions qui partagent le même nom. */
const elements = (page: Page) => page.locator('.c-demo__exemple').first().locator('details');

const ouverts = (page: Page) => elements(page).evaluateAll((liste) => liste.map((e) => (e as HTMLDetailsElement).open));

test('ouvrir une question ferme la précédente', async ({ page }) => {
  await page.goto(ADRESSE);
  expect(await ouverts(page)).toEqual([true, false, false]);

  await elements(page).nth(1).locator('summary').click();

  expect(await ouverts(page)).toEqual([false, true, false]);
});

test('chaque question offre une zone tactile de 44 px', async ({ page }) => {
  await page.goto(ADRESSE);

  expect(await zonesTropPetites(await page.locator('.c-accordion__resume').all())).toEqual([]);
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('fonctionne au clavier et sans JavaScript', async ({ page }) => {
    await page.goto(ADRESSE);
    const deuxieme = elements(page).nth(1);
    await expect(deuxieme.locator('p')).toBeHidden();

    await deuxieme.locator('summary').focus();
    await page.keyboard.press('Enter');

    await expect(deuxieme.locator('p')).toBeVisible();
    expect(await ouverts(page)).toEqual([false, true, false]);
  });
});

test('démonstration conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-accordion');
});
