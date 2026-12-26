import { expect, type Locator, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';
import { zonesTropPetites } from '../../outils/zone-tactile';

const ADRESSE = '/demo/composants/c-history-table';
const exemple = (page: Page, cas: string) => page.locator(`[data-cas="${cas}"] .c-history-table`);
const boite = async (cible: Locator) => (await cible.boundingBox())!;

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-history-table');
});

test('reste un tableau nommé, à toutes les largeurs', async ({ page }) => {
  await page.goto(ADRESSE);
  const tableau = exemple(page, 'team').getByRole('table', { name: 'Historique des passages' });

  await expect(tableau).toBeVisible();
  await expect(tableau.getByRole('columnheader')).toHaveCount(4);
  await expect(tableau.getByRole('row')).toHaveCount(4);
  await expect(tableau.getByRole('rowheader')).toHaveCount(3);
});

test('deux lignes par passage sous 768 px, des colonnes au-delà', async ({ page }) => {
  await page.goto(ADRESSE);
  const tableau = exemple(page, 'team');
  const enTete = await boite(tableau.locator('thead'));
  const ligne = tableau.locator('tbody tr').first();
  const nom = await boite(ligne.locator('.c-history-table__nom'));
  const role = await boite(ligne.locator('.c-history-table__role'));
  const entree = await boite(ligne.locator('.c-history-table__entree'));
  const sortie = await boite(ligne.locator('.c-history-table__sortie'));
  const fleche = ligne.locator('.c-history-table__fleche');

  if (page.viewportSize()!.width < 768) {
    expect(enTete.width).toBeLessThanOrEqual(1);
    expect(role.y).toBeGreaterThanOrEqual(nom.y + nom.height - 1);
    expect(entree.x).toBeGreaterThanOrEqual(nom.x + nom.width - 1);
    expect(sortie.x).toBeGreaterThanOrEqual(entree.x + entree.width - 1);
    await expect(fleche).toBeVisible();
  } else {
    expect(enTete.width).toBeGreaterThan(1);
    expect(Math.abs(role.y - nom.y)).toBeLessThanOrEqual(1);
    await expect(fleche).toBeHidden();
  }
});

test('« Actuel » en vert de texte', async ({ page }) => {
  await page.goto(ADRESSE);

  await expect(exemple(page, 'team').locator('.c-history-table__actuel').first()).toHaveCSS('color', 'rgb(0, 101, 61)');
});

test('liens de 44 px', async ({ page }) => {
  await page.goto(ADRESSE);
  const liens = await exemple(page, 'team').getByRole('link').all();

  expect(liens).toHaveLength(3);
  expect(await zonesTropPetites(liens)).toEqual([]);
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('les liens sont là', async ({ page }) => {
    await page.goto(ADRESSE);

    await expect(exemple(page, 'team').getByRole('link').first()).toHaveAttribute('href', '/demo/composants');
    await expect(exemple(page, 'sans-liens').getByRole('link')).toHaveCount(0);
  });
});

test('le nom du joueur est sous son pseudo, hors du lien ; un joueur n’en voit aucun sur ses teams', async ({
  page,
}) => {
  await page.goto(ADRESSE);
  const ligne = exemple(page, 'team').locator('tbody tr').first();
  const nom = ligne.locator('.c-history-table__nom-joueur');
  await expect(nom).toHaveText('Afi Houessou');
  await expect(nom).toHaveCSS('color', 'rgb(74, 74, 74)');
  const lien = ligne.getByRole('link', { name: 'Nova_Test', exact: true });
  const pseudo = await boite(lien);

  expect((await boite(nom)).y).toBeGreaterThanOrEqual(pseudo.y + pseudo.height - 1);
  await expect(exemple(page, 'joueur').locator('.c-history-table__nom-joueur')).toHaveCount(0);
});

test('un nom de 121 caractères ne déborde pas', async ({ page }) => {
  await page.goto(ADRESSE);
  const nom = exemple(page, 'long').locator('.c-history-table__nom-joueur');

  expect((await nom.textContent())!).toHaveLength(121);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(
    0,
  );
});

test('le nom suit le pseudo sans s’en détacher', async ({ page }) => {
  await page.goto(ADRESSE);
  const ecart = await exemple(page, 'team')
    .locator('tbody th')
    .first()
    .evaluate((cellule) => {
      const texte = document.createRange();
      texte.selectNodeContents(cellule.querySelector('a')!);
      const nom = cellule.querySelector('.c-history-table__nom-joueur')!;
      return nom.getBoundingClientRect().top - texte.getBoundingClientRect().bottom;
    });

  expect(ecart).toBeLessThanOrEqual(4);
});
