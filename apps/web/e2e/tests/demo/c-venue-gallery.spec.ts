import { expect, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';

const ADRESSE = '/demo/composants/c-venue-gallery';
const etroit = (page: Page) => page.viewportSize()!.width < 768;
const galerie = (page: Page) => page.locator('[data-cas="douze"] .c-venue-gallery');
const rangee = (page: Page) => galerie(page).locator('.c-venue-gallery__rangee');
const resume = (page: Page) => galerie(page).locator('summary');
const images = (page: Page) => galerie(page).locator('img');
const debordement = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
/** Numéros des photos repliées (5 à 12) demandées au serveur. */
function suivreLesRepliees(page: Page): Set<number> {
  const demandees = new Set<number>();
  page.on('request', (requete) => {
    const n = Number(new URL(requete.url()).searchParams.get('n'));
    if (n > 4) demandees.add(n);
  });
  return demandees;
}
/** Chaque photo se voit, au besoin après défilement, et se charge. */
async function lesDouzeSeMontrent(page: Page): Promise<void> {
  await expect(images(page)).toHaveCount(12);
  for (const image of await images(page).all()) {
    await image.scrollIntoViewIfNeeded();
    await expect(image).toBeVisible();
    await expect.poll(() => image.evaluate((e: HTMLImageElement) => e.naturalWidth)).toBeGreaterThan(0);
  }
}

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-venue-gallery');
});

test('les photos repliées ne sont demandées qu’à l’ouverture', async ({ page }, info) => {
  test.slow();
  const demandees = suivreLesRepliees(page);
  await page.goto(ADRESSE, { waitUntil: 'networkidle' });
  expect([...demandees]).toEqual([]);
  await expect(images(page).nth(4)).toBeHidden();
  await galerie(page).screenshot({ path: `resultats/captures/c-venue-gallery-fermee-${info.project.name}.png` });

  await resume(page).click();

  await lesDouzeSeMontrent(page);
  if (!etroit(page)) {
    // Parti sur sa propre rangée, « + 8 photos » ne laisse pas de case vide
    const cases = rangee(page).locator(':scope > li');
    const [deuxieme, quatrieme] = [(await cases.nth(1).boundingBox())!, (await cases.nth(3).boundingBox())!];
    expect(quatrieme.width).toBeCloseTo(deuxieme.width * 2 + 8, 0);
  }
  expect([...demandees].sort((a, b) => a - b)).toEqual([5, 6, 7, 8, 9, 10, 11, 12]);
  expect(await debordement(page)).toBe(0);
  await galerie(page).screenshot({ path: `resultats/captures/c-venue-gallery-ouverte-${info.project.name}.png` });
});

test('au clavier : « + 8 photos » s’ouvre et se referme avec Entrée', async ({ page }) => {
  await page.goto(ADRESSE);
  await rangee(page).focus();
  await page.keyboard.press('Tab');
  await expect(resume(page)).toBeFocused();

  await page.keyboard.press('Enter');
  await expect(images(page).nth(11)).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(images(page).nth(11)).toBeHidden();
});

test('sous 768 px, la rangée défile au clavier', async ({ page }) => {
  test.skip(!etroit(page), 'La grille ne défile pas');
  await page.goto(ADRESSE);
  await rangee(page).focus();
  await page.keyboard.press('ArrowRight');

  await expect.poll(() => rangee(page).evaluate((e) => e.scrollLeft)).toBeGreaterThan(0);
});

test('à partir de 768 px : une grande photo et les petites, sans trou', async ({ page }) => {
  test.skip(etroit(page), 'mise en page large');
  await page.goto(ADRESSE);
  const cases = await rangee(page)
    .locator(':scope > li')
    .evaluateAll((elements) => elements.map((e) => e.getBoundingClientRect().toJSON() as DOMRect));

  expect(cases).toHaveLength(5);
  const [grande, ...petites] = cases as [DOMRect, ...DOMRect[]];
  for (const petite of petites) expect(petite.height).toBeCloseTo(150, 0);
  expect(grande.height).toBeCloseTo(308, 0);
  expect(grande.width).toBeGreaterThan(petites[0]!.width * 1.9);

  // La dernière de quatre photos occupe les deux colonnes
  const quatre = page.locator('[data-cas="quatre"] .c-venue-gallery__rangee > li');
  const deuxieme = (await quatre.nth(1).boundingBox())!;
  const derniere = (await quatre.nth(3).boundingBox())!;
  expect(derniere.width).toBeCloseTo(deuxieme.width * 2 + 8, 0);
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('« + 8 photos » montre les douze', async ({ page }) => {
    test.slow();
    await page.goto(ADRESSE);
    await expect(images(page).nth(4)).toBeHidden();

    await resume(page).click();

    await lesDouzeSeMontrent(page);
    expect(await debordement(page)).toBe(0);
  });
});
