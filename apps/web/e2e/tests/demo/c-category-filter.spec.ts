import { expect, type Locator, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';
import { zonesTropPetites } from '../../outils/zone-tactile';

const ADRESSE = '/demo/composants/c-category-filter';
const rangee = (page: Page) => page.locator('.c-category-filter__liste').first();

/** L'anneau est peint hors du lien : une bande à côté de lui change avec le focus, sauf s'il est rogné. */
async function anneauPeint(page: Page, lien: Locator, cote: 'gauche' | 'droite' | 'haut' | 'bas'): Promise<boolean> {
  await lien.focus();
  const { x, y, width, height } = (await lien.boundingBox())!;
  const bande = {
    gauche: { x: x - 3.5, y: y + height / 2 - 8, width: 1, height: 16 },
    droite: { x: x + width + 2.5, y: y + height / 2 - 8, width: 1, height: 16 },
    haut: { x: x + width / 2 - 8, y: y - 3.5, width: 16, height: 1 },
    bas: { x: x + width / 2 - 8, y: y + height + 2.5, width: 16, height: 1 },
  }[cote];
  const avec = await page.screenshot({ clip: bande });
  await lien.blur();
  return !avec.equals(await page.screenshot({ clip: bande }));
}

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-category-filter');
});

test('à 375, la rangée défile sans faire déborder la page', async ({ page }, info) => {
  test.skip(info.project.name !== '375', 'Au-delà de 768 px, les filtres passent à la ligne');
  await page.goto(ADRESSE);

  expect(await rangee(page).evaluate((e) => e.scrollWidth - e.clientWidth)).toBeGreaterThan(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(
    0,
  );
});

test('à partir de 768, tout est visible sans défilement', async ({ page }, info) => {
  test.skip(info.project.name === '375', 'En mobile, la rangée défile');
  await page.goto(ADRESSE);

  expect(await rangee(page).evaluate((e) => e.scrollWidth - e.clientWidth)).toBe(0);
});

test('chaque filtre offre 44 px', async ({ page }) => {
  await page.goto(ADRESSE);
  const liens = await rangee(page).getByRole('link').all();

  expect(liens).toHaveLength(5);
  expect(await zonesTropPetites(liens)).toEqual([]);
});

test('le filtre actif est écrit en blanc sur fond sombre, au repos et au survol', async ({ page }) => {
  await page.goto(ADRESSE);
  const pastille = rangee(page).locator('[aria-current] .c-category-filter__pastille');
  const attendreMarquee = async () => {
    await expect(pastille).toHaveCSS('background-color', 'rgb(20, 20, 20)');
    await expect(pastille).toHaveCSS('color', 'rgb(255, 255, 255)');
  };

  await attendreMarquee();
  await pastille.hover();
  await attendreMarquee();
});

test('le focus clavier atteint le dernier filtre et le montre', async ({ page }) => {
  await page.goto(ADRESSE);
  const liens = rangee(page).getByRole('link');
  const dernier = liens.last();

  for (let i = 0; i < 12 && !(await dernier.evaluate((e) => e === document.activeElement)); i += 1) {
    await page.keyboard.press('Tab');
  }
  await expect(dernier).toBeFocused();
  await expect(dernier).toBeInViewport({ ratio: 1 });
  // Après une touche, le focus reposé par la mesure reste « visible »
  for (const cote of ['droite', 'haut', 'bas'] as const) {
    expect(await anneauPeint(page, dernier, cote), cote).toBe(true);
  }
  for (const cote of ['gauche', 'haut', 'bas'] as const) {
    expect(await anneauPeint(page, liens.first(), cote), cote).toBe(true);
  }
});
