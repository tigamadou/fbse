import { expect, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';
import { attendreHydratation } from '../../outils/hydratation';
import { zonesTropPetites } from '../../outils/zone-tactile';

const ADRESSE = '/demo/composants/c-search-box';
const boite = (page: Page) => page.getByRole('search').first();
const champ = (page: Page) => boite(page).getByRole('searchbox', { name: 'Rechercher un article' });
const attendue = new RegExp(`${ADRESSE}\\?categorie=competition&q=coupe$`);

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-search-box');
});

test('Entrée envoie q et le champ caché, sans recharger, et le champ garde le focus', async ({ page }) => {
  await page.goto(ADRESSE);
  await attendreHydratation(champ(page));
  await page.evaluate(() => Object.assign(window, { marque: true }));

  await champ(page).fill('coupe');
  await champ(page).press('Enter');

  await expect(page).toHaveURL(attendue);
  await expect(champ(page)).toHaveValue('coupe');
  await expect(champ(page)).toBeFocused();
  expect(await page.evaluate(() => 'marque' in window)).toBe(true);
});

test('le champ et le bouton offrent 44 px', async ({ page }) => {
  await page.goto(ADRESSE);

  expect(await zonesTropPetites([champ(page), boite(page).getByRole('button', { name: 'Rechercher' })])).toEqual([]);
});

test('au clavier, l’anneau de focus est peint autour du champ et du bouton', async ({ page }) => {
  await page.goto(ADRESSE);
  await champ(page).focus();
  const bouton = boite(page).getByRole('button', { name: 'Rechercher' });

  await expect(champ(page)).toHaveCSS('outline-style', 'solid');
  await page.keyboard.press('Tab');
  await expect(bouton).toBeFocused();
  const { x, y, width, height } = (await bouton.boundingBox())!;
  const bande = { x: x + width + 2.5, y: y + height / 2 - 8, width: 1, height: 16 };
  const avec = await page.screenshot({ clip: bande });
  await bouton.blur();

  expect(avec.equals(await page.screenshot({ clip: bande }))).toBe(false);
});

test('le cadre du champ atteint 3:1 sur blanc', async ({ page }) => {
  await page.goto(ADRESSE);

  await expect(boite(page)).toHaveCSS('outline-color', 'rgb(138, 138, 138)');
});

test('largeur entière, 320 px à partir de 1024', async ({ page }) => {
  await page.goto(ADRESSE);
  const { width } = (await boite(page).boundingBox())!;
  const ecran = page.viewportSize()!.width;

  expect(width).toBe(ecran >= 1024 ? 320 : ecran - (ecran >= 768 ? 80 : 40));
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('le bouton mène à la même adresse', async ({ page }) => {
    await page.goto(ADRESSE);

    await champ(page).fill('coupe');
    await boite(page).getByRole('button', { name: 'Rechercher' }).click();

    await expect(page).toHaveURL(attendue);
    await expect(champ(page)).toHaveValue('coupe');
  });
});

for (const javaScriptEnabled of [true, false]) {
  test.describe(javaScriptEnabled ? 'plusieurs valeurs' : 'plusieurs valeurs, sans JavaScript', () => {
    test.use({ javaScriptEnabled });

    test('la recherche garde les deux jeux de l’adresse', async ({ page }) => {
      await page.goto(`${ADRESSE}?jeu=a&jeu=b`);
      if (javaScriptEnabled) await attendreHydratation(champ(page));

      await champ(page).fill('coupe');
      await champ(page).press('Enter');

      await expect(page).toHaveURL(new RegExp(`${ADRESSE}\\?categorie=competition&jeu=a&jeu=b&q=coupe$`));
    });
  });
}
