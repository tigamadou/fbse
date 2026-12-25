import { expect, type Locator, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';
import { attendreHydratation } from '../../outils/hydratation';

const ADRESSE = '/demo/composants/c-stat-tile';
// L'espace des milliers est une espace fine insécable
const FINALE = /^4\s812$/;
const partieVisible = (page: Page, cas: string) =>
  page.locator(`[data-cas="${cas}"] .c-stat-tile__valeur [aria-hidden="true"]`).first();

/** Note chaque texte successif de la partie visible. */
const noter = (cible: Locator) =>
  cible.evaluate((element) => {
    const vus: string[] = [];
    (window as unknown as { vus: string[] }).vus = vus;
    new MutationObserver(() => vus.push(element.textContent!)).observe(element, {
      subtree: true,
      childList: true,
      characterData: true,
    });
  });
const vus = (page: Page) => page.evaluate(() => (window as unknown as { vus: string[] }).vus);

test('conforme en FR et EN', async ({ page }, info) => {
  // La capture montre les valeurs finales, pas un compte en cours
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await verifierDemo(page, info, 'c-stat-tile');
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('la valeur finale est affichée', async ({ page }) => {
    await page.goto(ADRESSE);

    await expect(partieVisible(page, 'valeurs')).toHaveText(FINALE);
  });
});

test('une tuile hors écran atteint sa valeur après défilement', async ({ page }) => {
  await page.goto(ADRESSE);
  const tuile = partieVisible(page, 'bas');
  await attendreHydratation(tuile);
  await expect(tuile).not.toBeInViewport();
  await noter(tuile);
  await tuile.scrollIntoViewIfNeeded();

  // Le compte est passé par d'autres valeurs avant de revenir à la finale
  await expect.poll(async () => (await vus(page)).length).toBeGreaterThan(1);
  await expect(tuile).toHaveText(FINALE);
});

test('mouvement réduit : la valeur finale reste affichée', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(ADRESSE);
  const tuile = partieVisible(page, 'bas');
  await attendreHydratation(tuile);
  await noter(tuile);
  await tuile.scrollIntoViewIfNeeded();

  await expect(tuile).toBeInViewport();
  await expect(tuile).toHaveText(FINALE);
  expect(await vus(page)).toEqual([]);
});

test('un grand nombre et un libellé long ne débordent pas', async ({ page }) => {
  await page.goto(ADRESSE);

  // Les textes, pas la tuile : ses équerres couvrent la bordure et comptent dans sa zone de défilement
  const textes = page.locator('.c-stat-tile__valeur, .c-stat-tile__libelle');
  await expect(textes.first()).toBeVisible();
  const debordements = await textes.evaluateAll((tout) => tout.filter((t) => t.scrollWidth > t.clientWidth).length);

  expect(debordements).toBe(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(
    0,
  );
});

test('la tuile claire : ni fond, ni bordure, ni équerres, texte sombre', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(ADRESSE);
  const tuile = page.locator('[data-cas="clair"] .c-stat-tile').first();

  await expect(tuile).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  await expect(tuile).toHaveCSS('border-top-width', '0px');
  await expect(tuile).toHaveCSS('color', 'rgb(20, 20, 20)');
  expect(await tuile.evaluate((e) => getComputedStyle(e, '::before').content)).toBe('none');
  await expect(tuile.locator('.c-stat-tile__valeur [aria-hidden="true"]')).toHaveText('38');
});

test('la tuile sombre garde sa bordure et ses équerres', async ({ page }) => {
  await page.goto(ADRESSE);
  const tuile = page.locator('[data-cas="valeurs"] .c-stat-tile').first();

  await expect(tuile).toHaveCSS('border-top-width', '1px');
  expect(await tuile.evaluate((e) => getComputedStyle(e, '::before').content)).toBe('""');
});
