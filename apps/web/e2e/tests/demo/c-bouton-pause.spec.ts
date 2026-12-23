import { expect, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';
import { attendreHydratation } from '../../outils/hydratation';
import { zonesTropPetites } from '../../outils/zone-tactile';

const ADRESSE = '/demo/composants/c-bouton-pause';

/** Ouvre la démonstration, horloge contrôlée, et rend les éléments de son premier exemple, déjà en marche. */
async function ouvrir(page: Page) {
  await page.clock.install();
  await page.goto(ADRESSE);
  const zone = page.locator('.p-demo-bouton-pause').first();
  await attendreHydratation(zone);
  await expect(zone).toHaveAttribute('data-anime', 'true');
  const bouton = (name: string) => zone.getByRole('button', { name });

  return {
    zone,
    image: zone.locator('.p-demo-bouton-pause__image'),
    precedent: bouton('Précédent'),
    suivant: bouton('Suivant'),
    pause: bouton('Mettre en pause le défilement'),
    reprendre: bouton('Reprendre le défilement'),
  };
}

/** Sort la souris et le focus de la zone. */
async function sortir(page: Page): Promise<void> {
  await page.mouse.move(0, 0);
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
}

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-bouton-pause');
});

test('défile seul', async ({ page }) => {
  const { image } = await ouvrir(page);

  await page.clock.runFor(6500);

  await expect(image).toHaveText('Image 2 sur 3');
});

test('la pause tient jusqu’à la relance', async ({ page }) => {
  const { zone, image, pause, reprendre } = await ouvrir(page);

  await pause.click();
  await sortir(page);
  await page.clock.runFor(20000);
  await expect(image).toHaveText('Image 1 sur 3');

  await reprendre.click();
  await sortir(page);
  await expect(zone).toHaveAttribute('data-anime', 'true');
  await page.clock.runFor(6500);
  await expect(image).toHaveText('Image 2 sur 3');
});

test('le survol et le focus clavier suspendent', async ({ page }) => {
  const { zone, image, precedent } = await ouvrir(page);

  await image.hover();
  await expect(zone).toHaveAttribute('data-anime', 'false');
  await page.clock.runFor(20000);
  await expect(image).toHaveText('Image 1 sur 3');
  await sortir(page);
  await expect(zone).toHaveAttribute('data-anime', 'true');

  // Le premier arrêt est le retour à la liste, le second « Précédent »
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(precedent).toBeFocused();
  await expect(zone).toHaveAttribute('data-anime', 'false');
  await page.clock.runFor(20000);
  await expect(image).toHaveText('Image 1 sur 3');
  await sortir(page);
  await expect(zone).toHaveAttribute('data-anime', 'true');
  await page.clock.runFor(6500);
  await expect(image).toHaveText('Image 2 sur 3');
});

test.describe('au doigt', () => {
  test.use({ hasTouch: true });

  test('pause puis reprendre relance le défilement', async ({ page }) => {
    const { zone, image, pause, reprendre } = await ouvrir(page);

    await pause.tap();
    await expect(zone).toHaveAttribute('data-anime', 'false');
    await reprendre.tap();

    await expect(zone).toHaveAttribute('data-anime', 'true');
    await page.clock.runFor(6500);
    await expect(image).toHaveText('Image 2 sur 3');
  });
});

test('au clavier, précédent, suivant et pause sont atteignables et agissent', async ({ page }) => {
  const { image, precedent, suivant, pause, reprendre } = await ouvrir(page);

  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(precedent).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(image).toHaveText('Image 3 sur 3');
  await page.keyboard.press('Tab');
  await expect(suivant).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(image).toHaveText('Image 1 sur 3');
  await page.keyboard.press('Tab');
  await expect(pause).toBeFocused();
  await page.keyboard.press('Space');
  await expect(reprendre).toBeFocused();
  await expect(reprendre).toHaveCSS('outline-style', 'solid');
});

test('mouvement réduit : rien ne défile et le bouton est masqué', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.install();
  await page.goto(ADRESSE);
  const zone = page.locator('.p-demo-bouton-pause').first();
  await attendreHydratation(zone);

  await page.clock.runFor(20000);

  await expect(zone.locator('.p-demo-bouton-pause__image')).toHaveText('Image 1 sur 3');
  await expect(zone.locator('.c-bouton-pause')).toBeHidden();
});

test("zone tactile d'au moins 44 px", async ({ page }) => {
  const { precedent, suivant, pause } = await ouvrir(page);

  expect(await zonesTropPetites([precedent, suivant, pause])).toEqual([]);
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('aucun bouton pause mort', async ({ page }) => {
    await page.goto(ADRESSE);

    await expect(page.locator('.p-demo-bouton-pause').first()).toBeVisible();
    await expect(page.locator('.c-bouton-pause')).toHaveCount(0);
  });
});
