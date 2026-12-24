import { expect, type Locator, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';

const ADRESSE = '/demo/composants/c-logo-row';
const rangee = (page: Page, cas: string) => page.locator(`[data-cas="${cas}"] .c-logo-row`);

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-logo-row');
});

test('en mobile la rangée défile au clavier', async ({ page }) => {
  test.skip(page.viewportSize()!.width >= 768, 'la rangée ne défile qu’en mobile');
  await page.goto(ADRESSE);
  const liste = rangee(page, 'douze');
  await liste.focus();
  await expect(liste).toBeFocused();
  await page.keyboard.press('ArrowRight');

  await expect.poll(() => liste.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0);
});

test('dès 768 px tout est visible sans défilement', async ({ page }) => {
  test.skip(page.viewportSize()!.width < 768, 'en mobile la rangée défile');
  await page.goto(ADRESSE);
  const liste = rangee(page, 'douze');

  await expect(liste.locator('li')).toHaveCount(12);
  expect(await liste.evaluate((element) => element.scrollWidth - element.clientWidth)).toBe(0);
});

test('la page ne déborde pas', async ({ page }) => {
  await page.goto(ADRESSE);
  await expect(rangee(page, 'douze')).toBeVisible();

  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(
    0,
  );
});

test('au clavier, l’anneau de focus d’un logo n’est pas rogné par la rangée', async ({ page }) => {
  await page.goto(ADRESSE);
  // Après une touche, le focus posé par le test reste « visible »
  await page.keyboard.press('Tab');
  const lien = rangee(page, 'partenaires').locator('a').first();
  await lien.focus();
  const { x, y, width, height } = (await lien.boundingBox())!;

  // Deux bandes hors de la case, à gauche et au-dessus
  const bandes = [
    { x: x - 3, y: y + height / 2 - 10, width: 2, height: 20 },
    { x: x + width / 2 - 10, y: y - 3, width: 20, height: 2 },
  ];
  const avec = [];
  for (const clip of bandes) avec.push(await page.screenshot({ clip }));
  await lien.blur();

  for (const [rang, clip] of bandes.entries()) {
    expect(avec[rang]!.equals(await page.screenshot({ clip }))).toBe(false);
  }
});

test('un nom long sans logo se lit en entier', async ({ page }) => {
  await page.goto(ADRESSE);
  const cases = rangee(page, 'long').locator('.c-logo-row__case');
  await expect(cases).toHaveCount(2);

  const tailles = await cases.evaluateAll((tout) =>
    tout.map((c) => ({ coupe: c.scrollHeight > c.clientHeight, hauteur: c.getBoundingClientRect().height })),
  );
  expect(tailles.map(({ coupe }) => coupe)).toEqual([false, false]);
  // Les cases d'une rangée restent alignées
  expect(tailles[0]!.hauteur).toBe(tailles[1]!.hauteur);
});

/** Mots d'un repli écrits sur plus d'une ligne : coupés au milieu. */
const motsCoupes = (liste: Locator) =>
  liste.locator('.c-logo-row__case').evaluateAll((cases) =>
    cases.flatMap((c) => {
      const texte = c.firstChild;
      if (!(texte instanceof Text)) return [];
      return Array.from(texte.data.matchAll(/\S+/g)).flatMap((mot) => {
        const etendue = document.createRange();
        etendue.setStart(texte, mot.index);
        etendue.setEnd(texte, mot.index + mot[0].length);
        return etendue.getClientRects().length > 1 ? [mot[0]] : [];
      });
    }),
  );

test('aucun nom de partenaire n’est coupé au milieu d’un mot', async ({ page }) => {
  for (const prefixe of ['', '/en']) {
    await page.goto(`${prefixe}${ADRESSE}`);
    await page.evaluate(() => document.fonts.ready);
    const liste = rangee(page, 'mots');

    await expect(liste).toContainText('Confédération');
    expect(await motsCoupes(liste)).toEqual([]);
  }
});

test('un mot plus long que sa case se coupe sans en sortir', async ({ page }) => {
  await page.goto(ADRESSE);
  const cases = rangee(page, 'long').locator('.c-logo-row__case');
  await expect(cases).toHaveCount(2);

  expect(await cases.evaluateAll((tout) => tout.map((c) => c.scrollWidth > c.clientWidth))).toEqual([false, false]);
});

test('la case d’un mot trop long s’arrête à 220 px', async ({ page }) => {
  await page.goto(ADRESSE);
  await page.evaluate(() => document.fonts.ready);
  const motLong = rangee(page, 'long').locator('.c-logo-row__case').nth(1);

  expect((await motLong.boundingBox())!.width).toBe(220);
});

test('une case avec logo garde sa hauteur', async ({ page }) => {
  await page.goto(ADRESSE);
  const hauteur = page.viewportSize()!.width < 768 ? 88 : 104;

  expect((await rangee(page, 'partenaires').locator('a').first().boundingBox())!.height).toBe(hauteur);
});

test('16 px séparent les cases', async ({ page }) => {
  await page.goto(ADRESSE);
  const cases = await rangee(page, 'douze')
    .locator('li')
    .evaluateAll((tout) => tout.map((li) => li.getBoundingClientRect().toJSON() as DOMRect));
  const memeRangee = cases.filter(({ y }) => y === cases[0]!.y);

  expect(memeRangee.length).toBeGreaterThan(1);
  for (const [rang, boite] of memeRangee.slice(1).entries()) {
    expect(boite.x - memeRangee[rang]!.right).toBeCloseTo(16, 0);
  }
  const suivante = cases.find(({ y }) => y > cases[0]!.y);
  if (suivante) expect(suivante.y - cases[0]!.bottom).toBeCloseTo(16, 0);
});
