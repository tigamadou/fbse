import { expect, type Locator, type Page, test } from '@playwright/test';
import { verifierAccessibilite } from '../../outils/accessibilite';
import { verifierDemo } from '../../outils/demo';

const ADRESSE = '/demo/composants/c-dialog';
const COURT = 'Partager';
const LONG = 'Lire le règlement';
const TITRE_LONG = 'Voir la convocation';

const declencheur = (page: Page, nom: string) => page.getByRole('button', { name: nom, exact: true });
const dialogue = (page: Page) => page.getByRole('dialog');
const fermer = (page: Page) => dialogue(page).getByRole('button', { name: 'Fermer' });

/** Attend la fin de l'animation d'entrée. */
const stabiliser = (cible: Locator) =>
  cible.evaluate(async (e) => {
    await Promise.all(e.getAnimations().map((a) => a.finished));
  });

async function ouvrir(page: Page, nom = COURT) {
  await declencheur(page, nom).click();
  await expect(dialogue(page)).toBeVisible();
  await stabiliser(dialogue(page));
}

const defilement = (page: Page) => page.evaluate(() => window.scrollY);

test('démonstration conforme', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-dialog');
});

test('ouvert, le dialogue est modal et accessible', async ({ page }, info) => {
  await page.goto(ADRESSE);
  await ouvrir(page);

  expect(await dialogue(page).evaluate((e) => e.matches(':modal'))).toBe(true);
  await expect(dialogue(page)).toHaveAccessibleName('Partager ce tournoi');
  await expect(dialogue(page)).toHaveAccessibleDescription('Open National Tekken 8 — Étape 3');
  await expect(fermer(page)).toBeFocused();
  await verifierAccessibilite(page);
  await page.screenshot({ path: `resultats/captures/c-dialog-ouvert-${info.project.name}.png` });
});

test('le focus est retenu', async ({ page }) => {
  await page.goto(ADRESSE);
  await ouvrir(page);
  const dehors = () =>
    page.evaluate(() => {
      const actif = document.activeElement;
      return actif !== document.body && !actif?.closest('dialog[open]');
    });

  for (const touche of ['Tab', 'Shift+Tab']) {
    for (let pas = 0; pas < 10; pas += 1) {
      await page.keyboard.press(touche);
      expect(await dehors()).toBe(false);
    }
  }
});

for (const [moyen, demander] of [
  ['Échap', (page: Page) => page.keyboard.press('Escape')],
  ['le bouton Fermer', (page: Page) => fermer(page).click()],
  ['un clic hors du cadre', (page: Page) => page.mouse.click(5, 5)],
] as const) {
  test(`${moyen} ferme et rend le focus au déclencheur`, async ({ page }) => {
    await page.goto(ADRESSE);

    // Deux fois de suite : le dialogue se rouvre après chaque fermeture
    for (let fois = 0; fois < 2; fois += 1) {
      await ouvrir(page);
      await demander(page);
      await expect(dialogue(page)).toBeHidden();
      await expect(declencheur(page, COURT)).toBeFocused();
    }
  });
}

test('un clic dans le cadre ne ferme pas, ni un glissé du cadre vers le voile', async ({ page }) => {
  await page.goto(ADRESSE);
  await ouvrir(page);
  const titre = dialogue(page).getByRole('heading');

  await titre.click();
  await expect(dialogue(page)).toBeVisible();

  await titre.hover();
  await page.mouse.down();
  await page.mouse.move(5, 5);
  await page.mouse.up();
  await expect(dialogue(page)).toBeVisible();
});

test('la page derrière ne défile pas', async ({ page }) => {
  await page.goto(ADRESSE);
  await ouvrir(page);
  await expect(page.locator('html')).toHaveCSS('overflow', 'hidden');
  const avant = await defilement(page);

  await page.mouse.move(5, 5);
  await page.mouse.wheel(0, 600);
  await page.evaluate(() => new Promise((suite) => requestAnimationFrame(() => requestAnimationFrame(suite))));
  expect(await defilement(page)).toBe(avant);

  // Témoin : une fois le dialogue fermé, la même molette fait défiler
  await page.keyboard.press('Escape');
  await expect(dialogue(page)).toBeHidden();
  await page.mouse.wheel(0, 600);
  await expect.poll(() => defilement(page)).toBeGreaterThan(avant);
});

test("un contenu plus haut que l'écran défile dans le cadre", async ({ page }, info) => {
  await page.goto(ADRESSE);
  await ouvrir(page, LONG);
  const avant = await defilement(page);
  const contenu = dialogue(page).locator('.c-dialog__contenu');
  const lien = dialogue(page).getByRole('link');

  await expect(dialogue(page)).toBeInViewport({ ratio: 1 });
  await expect(fermer(page)).toBeInViewport({ ratio: 1 });
  expect(await contenu.evaluate((e) => e.scrollHeight > e.clientHeight)).toBe(true);
  await expect(lien).not.toBeInViewport();
  await page.screenshot({ path: `resultats/captures/c-dialog-long-${info.project.name}.png` });

  await lien.scrollIntoViewIfNeeded();

  await expect(lien).toBeInViewport();
  await expect(fermer(page)).toBeInViewport({ ratio: 1 });
  expect(await defilement(page)).toBe(avant);
});

test('au clavier, un contenu long défile sans faire défiler la page', async ({ page }) => {
  await page.goto(ADRESSE);
  await ouvrir(page, LONG);
  const avant = await defilement(page);
  const contenu = dialogue(page).locator('.c-dialog__contenu');
  const position = () => contenu.evaluate((e) => e.scrollTop);
  await expect(fermer(page)).toBeFocused();

  await page.keyboard.press('Tab');
  await expect(contenu).toBeFocused();
  expect(await position()).toBe(0);

  await page.keyboard.press('ArrowDown');
  await expect.poll(position).toBeGreaterThan(0);
  const apresFleche = await position();
  await page.keyboard.press('PageDown');
  await expect.poll(position).toBeGreaterThan(apresFleche);
  expect(await defilement(page)).toBe(avant);
});

test('le bouton Fermer offre au moins 44 px sur 44 au doigt', async ({ page }) => {
  await page.goto(ADRESSE);
  await ouvrir(page);
  const boite = (await fermer(page).boundingBox())!;

  expect(boite.width).toBeGreaterThanOrEqual(44);
  expect(boite.height).toBeGreaterThanOrEqual(44);
});

test('un titre long passe à la ligne sans déborder', async ({ page }, info) => {
  await page.goto(ADRESSE);
  await ouvrir(page, TITRE_LONG);

  expect(await dialogue(page).evaluate((e) => e.scrollWidth - e.clientWidth)).toBe(0);
  await expect(fermer(page)).toBeInViewport({ ratio: 1 });
  await page.screenshot({ path: `resultats/captures/c-dialog-titre-long-${info.project.name}.png` });
});

test('feuille en bas sous 768 px, modale centrée de 480 px au-delà', async ({ page }) => {
  await page.goto(ADRESSE);
  await ouvrir(page);
  const boite = (await dialogue(page).boundingBox())!;
  const { largeur, hauteur } = await page.evaluate(() => ({
    largeur: document.documentElement.clientWidth,
    hauteur: document.documentElement.clientHeight,
  }));
  const poignee = dialogue(page).locator('.c-dialog__poignee');

  if (largeur < 768) {
    expect(boite.x).toBeCloseTo(0, 0);
    expect(boite.width).toBeCloseTo(largeur, 0);
    expect(boite.y + boite.height).toBeCloseTo(hauteur, 0);
    await expect(poignee).toBeVisible();
  } else {
    expect(boite.width).toBeCloseTo(480, 0);
    expect(boite.x + boite.width / 2).toBeCloseTo(largeur / 2, 0);
    expect(boite.y + boite.height / 2).toBeCloseTo(hauteur / 2, 0);
    await expect(poignee).toBeHidden();
  }
});

test('mouvement réduit : aucune animation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(ADRESSE);
  await ouvrir(page);

  await expect(dialogue(page)).toHaveCSS('animation-name', 'none');

  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(dialogue(page)).not.toHaveCSS('animation-name', 'none');
});
