import { expect, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';
import { attendreHydratation } from '../../outils/hydratation';

const ADRESSE = '/demo/composants/c-card';

async function cliquerLeCoin(page: Page): Promise<void> {
  await page.goto(ADRESSE);
  const carte = page.locator('.c-card--joueur').first();
  await carte.scrollIntoViewIfNeeded();
  const boite = (await carte.boundingBox())!;
  await page.mouse.click(boite.x + boite.width - 6, boite.y + boite.height - 6);
}

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-card');
});

test('un clic loin du titre suit le lien de la carte', async ({ page }) => {
  await cliquerLeCoin(page);

  await expect(page).toHaveURL(/#joueur$/);
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('la carte reste entièrement cliquable', async ({ page }) => {
    await cliquerLeCoin(page);

    await expect(page).toHaveURL(/#joueur$/);
  });
});

test('le lien étendu reste sous ce qui recouvre la carte', async ({ page }) => {
  await page.goto(ADRESSE);
  const carte = page.locator('.c-card--joueur').first();
  // La page hydratée, le DOM peut être modifié sans écart d'hydratation
  await attendreHydratation(carte);
  await carte.scrollIntoViewIfNeeded();
  const auCentre = () =>
    carte.evaluate((c) => {
      const { left, top, width, height } = c.getBoundingClientRect();
      return document.elementFromPoint(left + width / 2, top + height / 2)?.className;
    });
  // Témoin : sans rien par-dessus, le lien étendu prend le centre de la carte
  expect(await auCentre()).toBe('c-card__lien');

  await carte.evaluate((c) => {
    const { left, top, width, height } = c.getBoundingClientRect();
    const dessus = document.createElement('div');
    dessus.className = 'recouvrement';
    // Positionné, sans z-index ; hors de l'arbre rendu par la page, que React ne reconstruit donc pas
    Object.assign(dessus.style, {
      position: 'fixed',
      left: `${left}px`,
      top: `${top}px`,
      width: `${width}px`,
      height: `${height}px`,
    });
    document.body.append(dessus);
  });

  expect(await auCentre()).toBe('recouvrement');
});

test('au clavier, le focus entoure la carte', async ({ page }) => {
  await page.goto(ADRESSE);
  // Le premier arrêt est le retour à la liste, le second la première carte
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  const lien = page.locator('.c-card__lien').first();

  await expect(lien).toBeFocused();
  await expect(lien).toHaveCSS('outline-style', 'none');
  expect(await lien.evaluate((element) => getComputedStyle(element, '::after').outlineStyle)).toBe('solid');
});

test('le survol fonce la bordure sans déplacer la carte', async ({ page }) => {
  await page.goto(ADRESSE);
  const carte = page.locator('.c-card--team').first();
  await carte.scrollIntoViewIfNeeded();
  const avant = await carte.boundingBox();
  await carte.hover();

  await expect(carte).toHaveCSS('border-top-color', 'rgb(138, 138, 138)');
  expect(await carte.boundingBox()).toEqual(avant);
});

test('un nom très long ne déborde pas', async ({ page }) => {
  await page.goto(ADRESSE);

  const debordements = await page
    .locator('.c-card')
    .evaluateAll((cartes) => cartes.filter((carte) => carte.scrollWidth > carte.clientWidth).length);

  expect(debordements).toBe(0);
});

test('le titre de tournoi est en Rajdhani capitales, le nom d’un joueur garde sa casse', async ({ page }) => {
  await page.goto(ADRESSE);
  const tournoi = page.locator('.c-card--tournoi .c-card__titre').first();
  const joueur = page.locator('.c-card--joueur .c-card__titre').first();

  await expect(tournoi).toHaveCSS('text-transform', 'uppercase');
  await expect(tournoi).toHaveCSS('font-family', /^Rajdhani/);
  await expect(joueur).toHaveCSS('text-transform', 'none');
  await expect(joueur).toHaveCSS('font-family', /^Rajdhani/);
});

test('le survol agrandit la photo', async ({ page }) => {
  await page.goto(ADRESSE);
  const carte = page.locator('.c-card--photo').first();
  const image = carte.locator('img');
  await expect(image).toHaveCSS('transform', 'none');
  await carte.hover();

  await expect(image).not.toHaveCSS('transform', 'none');
});

test('mouvement réduit : la photo ne bouge pas', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(ADRESSE);
  const carte = page.locator('.c-card--photo').first();
  await carte.hover();

  await expect(carte.locator('img')).toHaveCSS('transform', 'none');
});

test('le titre passe sous la photo, le statut dessus', async ({ page }) => {
  await page.goto(ADRESSE);
  const carte = page.locator('.c-card--photo').first();
  const media = (await carte.locator('.c-card__media').boundingBox())!;
  const statut = (await carte.locator('.c-status').boundingBox())!;
  const titre = (await carte.locator('.c-card__titre').boundingBox())!;

  expect(titre.y).toBeGreaterThanOrEqual(media.y + media.height);
  expect(statut.y).toBeGreaterThan(media.y);
  expect(statut.y + statut.height).toBeLessThan(media.y + media.height);
  expect(statut.x).toBeGreaterThan(media.x);
});

test('sans lien, le survol ne change ni bordure ni photo', async ({ page }) => {
  await page.goto(ADRESSE);
  const [joueur, tournoi] = ['joueur', 'tournoi'].map((type) =>
    page.locator(`[data-cas="sans-lien"] .c-card--${type}`),
  );
  await joueur.hover();
  await expect(joueur).toHaveCSS('border-top-color', 'rgb(228, 228, 228)');

  await tournoi.hover();
  await expect(tournoi.locator('img')).toHaveCSS('transform', 'none');
});

test('sans lien, la carte n’a aucun arrêt clavier', async ({ page }) => {
  await page.goto(ADRESSE);
  const cartes = page.locator('[data-cas="sans-lien"] .c-card');

  await expect(cartes).toHaveCount(2);
  await expect(cartes.locator('a, button, [tabindex]')).toHaveCount(0);
});

test('un tag de cinq lettres tient sur une ligne dans la vignette', async ({ page }) => {
  await page.goto(ADRESSE);
  const vignette = page.locator('[data-cas="membres"] span.c-card__vignette');

  await expect(vignette).toHaveText('WWWWW');
  expect(
    await vignette.evaluate((element) => {
      const texte = document.createRange();
      texte.selectNodeContents(element);
      const lignes = texte.getClientRects();
      return { lignes: lignes.length, deborde: lignes[0]!.width > element.clientWidth };
    }),
  ).toEqual({ lignes: 1, deborde: false });
});

test('le logo d’une team se voit en entier', async ({ page }) => {
  await page.goto(ADRESSE);

  await expect(page.locator('.c-card--team img.c-card__vignette').first()).toHaveCSS('object-fit', 'contain');
});

test('le nom est sous le pseudo, en gris, hors du lien qui mène toujours au profil', async ({ page }) => {
  await page.goto(ADRESSE);
  const carte = page.locator('.c-card--joueur').first();
  const nom = carte.locator('.c-card__nom');
  await expect(nom).toHaveText('Rodrigue Ahouansou');
  await nom.scrollIntoViewIfNeeded();
  const titre = (await carte.locator('.c-card__titre').boundingBox())!;
  const boite = (await nom.boundingBox())!;

  expect(boite.y).toBeGreaterThanOrEqual(titre.y + titre.height - 1);
  await expect(nom).toHaveCSS('color', 'rgb(74, 74, 74)');
  await expect(carte.getByRole('link')).toHaveAccessibleName('Kpakpato');
  // Le lien étendu recouvre le nom : le clic porte sur lui
  await page.mouse.click(boite.x + boite.width / 2, boite.y + boite.height / 2);
  await expect(page).toHaveURL(/#joueur$/);
});
