import { expect, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';

const ADRESSE = '/demo/composants/c-table';

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-table');
});

test('le cadre est atteint par Tab', async ({ page }) => {
  await page.goto(ADRESSE);
  // Premier arrêt : le retour à la liste ; second : le cadre du premier tableau
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');

  await expect(page.locator('.c-table').first()).toBeFocused();
});

test('à 375 px, le cadre prend le focus et défile aux flèches, sans débordement de la page', async ({ page }, info) => {
  test.skip(info.project.name !== '375', 'Le tableau ne déborde de son cadre qu’en mobile');
  await page.goto(ADRESSE);
  const cadre = page.locator('.c-table').first();
  await cadre.focus();
  await page.keyboard.press('ArrowRight');

  await expect.poll(() => cadre.evaluate((c) => c.scrollLeft)).toBeGreaterThan(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(
    0,
  );
});

test('chaque lien de tri offre au moins 44 px au doigt', async ({ page }) => {
  await page.goto(ADRESSE);
  const liens = await page.locator('.c-table__tri').all();

  expect(liens.length).toBe(3);
  for (const lien of liens) {
    const boite = await lien.boundingBox();
    expect(boite?.height).toBeGreaterThanOrEqual(44);
    expect(boite?.width).toBeGreaterThanOrEqual(44);
  }
});

test('les colonnes numériques sont alignées à droite, les colonnes de texte à gauche', async ({ page }) => {
  await page.goto(ADRESSE);
  const tableau = page.locator('.c-table').first();

  for (const [colonne, alignement] of [
    ['Joueur', 'left'],
    ['Département', 'left'],
    ['Tournois', 'right'],
    ['Points', 'right'],
  ] as const) {
    const entete = tableau.getByRole('columnheader', { name: colonne, exact: true });
    const rang = await entete.evaluate((th: HTMLTableCellElement) => th.cellIndex);

    await expect(entete).toHaveCSS('text-align', alignement);
    await expect(tableau.locator('tbody tr').first().locator('th, td').nth(rang)).toHaveCSS('text-align', alignement);
  }
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('trier garde vue=liste et pose aria-sort', async ({ page }) => {
    await page.goto(`${ADRESSE}?vue=liste`);
    await page.getByRole('link', { name: 'Points', exact: true }).click();

    await expect(page).toHaveURL(`${ADRESSE}?vue=liste&tri=points&sens=desc`);
    await expect(page.locator('th[aria-sort]')).toHaveCount(1);
    await expect(page.locator('th[aria-sort]')).toHaveAttribute('aria-sort', 'descending');
  });
});
