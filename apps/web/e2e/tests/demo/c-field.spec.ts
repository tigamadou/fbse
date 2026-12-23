import { expect, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';

const ADRESSE = '/demo/composants/c-field';

test('démonstration conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-field');
});

test('le texte saisi fait 16 px', async ({ page }) => {
  await page.goto(ADRESSE);

  for (const selecteur of ['#champ-texte', '#champ-liste', '#champ-zone']) {
    await expect(page.locator(selecteur)).toHaveCSS('font-size', '16px');
  }
});

test('les zones tactiles font 44 px', async ({ page }) => {
  await page.goto(ADRESSE);

  const zones = page.locator('.c-field__saisie, .c-field__ligne, .c-field__ligne label');
  expect(await zones.count()).toBeGreaterThan(20);
  const trop_petites = await zones.evaluateAll((elements) =>
    elements.filter((e) => e.getBoundingClientRect().height < 44).map((e) => e.outerHTML.slice(0, 120)),
  );
  expect(trop_petites).toEqual([]);
});

test('toute la ligne d’une case la coche', async ({ page }) => {
  await page.goto(ADRESSE);
  const ligne = page.locator('.c-field__ligne').filter({ has: page.locator('#champ-case') });

  const { width, height } = (await ligne.boundingBox())!;
  await ligne.click({ position: { x: width - 2, y: height - 2 } });

  await expect(page.locator('#champ-case')).toBeChecked();
});

test('l’interrupteur bascule à la barre d’espace', async ({ page }) => {
  await page.goto(ADRESSE);
  const interrupteur = page.locator('#champ-interrupteur');
  await expect(interrupteur).not.toBeChecked();

  await interrupteur.focus();
  await page.keyboard.press('Space');

  await expect(interrupteur).toBeChecked();
});

test('aucune transition avec mouvement réduit', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(ADRESSE);

  const durees = await page
    .locator('#champ-interrupteur')
    .evaluate((element) =>
      [undefined, '::before'].map((pseudo) => parseFloat(getComputedStyle(element, pseudo).transitionDuration)),
    );

  for (const duree of durees) expect(duree).toBeLessThanOrEqual(0.00001);
});
