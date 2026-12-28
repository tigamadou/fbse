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

/** Cases de la grille d'un cas, et la rangée qui les porte. */
async function grille(page: Page, cas: string) {
  const boites = (selecteur: string) =>
    page
      .locator(`[data-cas="${cas}"] ${selecteur}`)
      .evaluateAll((elements) => elements.map((e) => e.getBoundingClientRect().toJSON() as DOMRect));
  const [fond] = await boites('.c-venue-gallery__rangee');
  return { fond: fond!, cases: await boites('.c-venue-gallery__rangee > li') };
}

test('à partir de 768 px : une, deux ou trois photos remplissent la grille', async ({ page }) => {
  test.skip(etroit(page), 'mise en page large');
  await page.goto(ADRESSE);

  const une = await grille(page, 'une');
  expect(une.cases).toHaveLength(1);
  expect(une.cases[0]!.width).toBeCloseTo(une.fond.width, 0);
  expect(une.cases[0]!.height).toBeCloseTo(une.fond.height, 0);

  const deux = await grille(page, 'deux');
  expect(deux.cases).toHaveLength(2);
  const [premiere, seconde] = deux.cases as [DOMRect, DOMRect];
  expect(seconde.width).toBeCloseTo(premiere.width, 0);
  expect(seconde.height).toBeCloseTo(premiere.height, 0);
  expect(premiere.width + 8 + seconde.width).toBeCloseTo(deux.fond.width, 0);
  expect(premiere.height).toBeCloseTo(deux.fond.height, 0);

  const trois = await grille(page, 'trois');
  expect(trois.cases).toHaveLength(3);
  const [grande, dessus, dessous] = trois.cases as [DOMRect, DOMRect, DOMRect];
  expect(dessous.x).toBeCloseTo(dessus.x, 0);
  expect(dessus.height + 8 + dessous.height).toBeCloseTo(grande.height, 0);
  expect(grande.height).toBeCloseTo(trois.fond.height, 0);
  for (const petite of [dessus, dessous]) {
    expect(grande.width + 8 + petite.width).toBeCloseTo(trois.fond.width, 0);
  }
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

/** Rapport de contraste WCAG entre deux couleurs « r,v,b ». */
function contraste(une: string, autre: string): number {
  const luminance = (couleur: string) => {
    const [r, v, b] = couleur.split(',').map((canal) => {
      const c = Number(canal) / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    }) as [number, number, number];
    return 0.2126 * r + 0.7152 * v + 0.0722 * b;
  };
  const [claire, sombre] = [luminance(une), luminance(autre)].sort((x, y) => y - x) as [number, number];
  return (claire + 0.05) / (sombre + 0.05);
}

// Les deux cas extrêmes, à la place des photos de démonstration : la couleur de l'anneau, et le blanc
for (const { photo, couleur, rvb } of [
  { photo: 'sombre', couleur: '#141414', rvb: '20,20,20' },
  { photo: 'claire', couleur: '#ffffff', rvb: '255,255,255' },
]) {
  test(`au clavier, l’anneau de la rangée se distingue sur une photo ${photo}`, async ({ page }, info) => {
    await page.route('**/demo/photo-*', (route) =>
      route.fulfill({
        contentType: 'image/svg+xml',
        body: `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675"><rect width="100%" height="100%" fill="${couleur}"/></svg>`,
      }),
    );
    await page.goto(ADRESSE);
    await page.evaluate(() => document.querySelectorAll('nextjs-portal').forEach((p) => p.remove()));
    // Tabulation réelle : le retour à la liste, puis les quatre premières galeries, puis celle de douze photos
    for (let i = 0; i < 6; i += 1) await page.keyboard.press('Tab');
    await expect(rangee(page)).toBeFocused();
    await rangee(page).evaluate((e) => e.scrollIntoView({ block: 'center' }));
    for (const image of await images(page).all()) {
      if (await image.isVisible()) await image.evaluate((e: HTMLImageElement) => ((e.loading = 'eager'), e.decode()));
    }
    const { x, y, width, height } = (await rangee(page).boundingBox())!;
    // Bords ramenés au pixel, comme à la peinture : la page peut être défilée d'une fraction
    const [gauche, haut, droite, bas] = [x, y, x + width, y + height].map(Math.round) as [
      number,
      number,
      number,
      number,
    ];
    const [milieu, quart] = [Math.floor((haut + bas) / 2), Math.floor(gauche + width / 4)];
    /** Le pixel à `d` px vers l'intérieur de chacun des quatre bords de la rangée. */
    const cotes = (d: number) => [
      [gauche + d, milieu],
      [droite - 1 - d, milieu],
      [quart, haut + d],
      [quart, bas - 1 - d],
    ];
    // Sous 768 px, l'anneau est dans la rangée : 2 px sombres, puis au moins 2 px blancs. Au-delà il l'entoure, et le
    // blanc est celui de la page, entre lui et les photos
    const profondeurs = etroit(page) ? [0, 1, 2, 3, 6] : [-4, -3, -2, -1];
    const capture = await page.screenshot({
      path: `resultats/captures/c-venue-gallery-focus-${photo}-${info.project.name}.png`,
      scale: 'css',
    });

    const couleurs = await page.evaluate(
      async ({ donnees, points }) => {
        const image = new Image();
        image.src = `data:image/png;base64,${donnees}`;
        await image.decode();
        const toile = new OffscreenCanvas(image.width, image.height).getContext('2d')!;
        toile.drawImage(image, 0, 0);
        return points.map((cotes) =>
          cotes.map(([px, py]) => toile.getImageData(px!, py!, 1, 1).data.slice(0, 3).join()),
        );
      },
      { donnees: capture.toString('base64'), points: profondeurs.map(cotes) },
    );

    const tous = (teinte: string) => Array(4).fill(teinte);
    const [anneau, lisere] = ['20,20,20', '255,255,255'];
    expect(couleurs).toEqual(
      [anneau, anneau, lisere, lisere, ...(etroit(page) ? [rvb] : [])].map((teinte) => tous(teinte)),
    );
    for (const [cote, dehors] of couleurs[1]!.entries()) {
      expect(contraste(dehors, couleurs[2]![cote]!)).toBeGreaterThanOrEqual(3);
    }
  });
}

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
