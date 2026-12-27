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

/**
 * Photos dont la déclinaison demandée est plus étroite que leur case. Avec des descripteurs « w », la largeur naturelle
 * d'une image est celle que « sizes » annonce.
 */
const tropEtroites = (page: Page) =>
  page.locator('.c-venue-gallery img').evaluateAll(async (elements) => {
    const visibles = (elements as HTMLImageElement[]).filter((image) => image.checkVisibility());
    for (const image of visibles) {
      image.loading = 'eager';
      await image.decode();
    }
    return visibles
      .filter((image) => image.naturalWidth < image.clientWidth - 1)
      .map((image) => `${image.src} : ${image.naturalWidth} pour ${image.clientWidth}`);
  });

test('chaque photo annonce au moins la largeur de sa case, galerie ouverte comprise', async ({ page }) => {
  test.slow();
  await page.goto(ADRESSE);
  expect(await tropEtroites(page)).toEqual([]);

  await resume(page).click();

  expect(await tropEtroites(page)).toEqual([]);
});

test('sous 768 px, la rangée va d’un bord à l’autre de l’écran', async ({ page }) => {
  test.skip(!etroit(page), 'La grille reste dans les marges');
  await page.goto(ADRESSE);
  const boite = (await rangee(page).boundingBox())!;

  expect([boite.x, boite.width]).toEqual([0, page.viewportSize()!.width]);
  expect((await images(page).first().boundingBox())!.x).toBe(0);
  expect(await debordement(page)).toBe(0);
});

test('au clavier, l’anneau de la rangée se voit sur ses quatre côtés', async ({ page }, info) => {
  await page.goto(ADRESSE);
  await page.evaluate(() => document.querySelectorAll('nextjs-portal').forEach((p) => p.remove()));
  // Tabulation réelle : le retour à la liste, puis les quatre premières galeries, puis celle de douze photos
  for (let i = 0; i < 6; i += 1) await page.keyboard.press('Tab');
  await expect(rangee(page)).toBeFocused();
  await rangee(page).evaluate((e) => e.scrollIntoView({ block: 'center' }));
  const { x, y, width, height } = (await rangee(page).boundingBox())!;
  // Bords ramenés au pixel, comme à la peinture : la page peut être défilée d'une fraction
  const [gauche, haut, droite, bas] = [x, y, x + width, y + height].map(Math.round) as [number, number, number, number];
  // L'anneau (2 px) est dans la rangée bord à bord sous 768 px, à 2 px autour d'elle au-delà
  const [avant, apres] = etroit(page) ? [1, -2] : [-3, 2];
  const [milieu, quart] = [(haut + bas) / 2, gauche + width / 4];
  const points = [
    [gauche + avant, milieu],
    [droite + apres, milieu],
    [quart, haut + avant],
    [quart, bas + apres],
  ];
  const capture = await page.screenshot({
    path: `resultats/captures/c-venue-gallery-focus-${info.project.name}.png`,
    scale: 'css',
  });

  const couleurs = await page.evaluate(
    async ({ donnees, points }) => {
      const image = new Image();
      image.src = `data:image/png;base64,${donnees}`;
      await image.decode();
      const toile = new OffscreenCanvas(image.width, image.height).getContext('2d')!;
      toile.drawImage(image, 0, 0);
      return points.map(([px, py]) =>
        toile.getImageData(Math.floor(px!), Math.floor(py!), 1, 1).data.slice(0, 3).join(),
      );
    },
    { donnees: capture.toString('base64'), points },
  );

  expect(couleurs).toEqual(Array(4).fill('20,20,20'));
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
