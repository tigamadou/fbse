import { expect, test } from '@playwright/test';
import { verifierAccessibilite } from '../../outils/accessibilite';
import { verifierDemo } from '../../outils/demo';

const ADRESSE = '/demo/composants/planche';

test('la planche passe en français et en anglais', async ({ page }, info) => {
  await verifierDemo(page, info, 'planche');
});

test('la planche n’est pas indexée', async ({ page }) => {
  await page.goto(ADRESSE);

  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
});

test('les libellés de la grille des boutons tiennent sur une ligne', async ({ page }) => {
  await page.goto(ADRESSE);
  const hauteurs = await page.locator('[data-etat] button').evaluateAll((boutons) => boutons.map((b) => b.clientHeight));

  expect(hauteurs).toEqual(Array(12).fill(hauteurs[0]));
  expect(hauteurs[0]).toBeLessThanOrEqual(44);
});

test('le podium se lit 1, 2, 3', async ({ page }) => {
  await page.goto(ADRESSE);
  const texte = await page.getByRole('list', { name: 'Podium' }).textContent();

  expect(texte).toMatch(/Kpakpato.*Zangbéto.*Ayaba/);
});

test('chaque carte est un seul lien qui répond 200', async ({ page, request }) => {
  await page.goto(ADRESSE);
  const cartes = await page.locator('[data-planche] article').all();

  expect(cartes).toHaveLength(3);
  for (const carte of cartes) {
    await expect(carte.getByRole('link')).toHaveCount(1);
    const adresse = await carte.getByRole('link').getAttribute('href');
    expect((await request.get(adresse!)).status()).toBe(200);
  }
});

test('le tableau défile dans son cadre : la dernière colonne reste atteignable', async ({ page }) => {
  await page.goto(ADRESSE);
  const points = page.getByRole('columnheader', { name: 'Points' });
  await points.scrollIntoViewIfNeeded();

  await expect(points).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(
    0,
  );
});

test('un tableau trié depuis l’adresse reste accessible', async ({ page }) => {
  await page.goto(`${ADRESSE}?tri=points&sens=desc`);

  await expect(page.locator('tbody tr').first()).toContainText('Zangbéto');
  await verifierAccessibilite(page);
});

test('aucune animation avec mouvement réduit', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(ADRESSE);

  expect(await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length)).toBe(0);
});

test('le QR mesure 240 px et reste entier', async ({ page }) => {
  await page.goto(ADRESSE);
  const qr = page.getByRole('img', { name: /^QR code vers / });
  const boite = await qr.boundingBox();

  expect(boite?.width).toBe(240);
  expect(boite?.height).toBe(240);
});
