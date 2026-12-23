import { expect, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';

const ADRESSE = '/demo/composants/c-button';

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-button');
});

test('la liste mène à c-button', async ({ page }) => {
  await page.goto('/demo/composants');
  await page.getByRole('link', { name: 'c-button' }).click();

  await expect(page).toHaveURL(new RegExp(`${ADRESSE}$`));
  await expect(page.getByRole('heading', { level: 1, name: 'Bouton' })).toBeVisible();
});

test('non indexée', async ({ page }) => {
  await page.goto(ADRESSE);

  await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute('content', /noindex/);
});

test('le principal fonce au survol', async ({ page }) => {
  await page.goto(ADRESSE);
  const bouton = page.locator('.c-button--principal.c-button--44').first();
  await bouton.hover();

  await expect(bouton).toHaveCSS('background-color', 'rgb(51, 51, 51)');
});

// Le fond est attendu d'abord : la couleur du texte suit la même transition, et vaut encore l'ancienne à son début.
for (const { variante, fond, texte } of [
  { variante: 'principal', fond: 'rgb(51, 51, 51)', texte: 'rgb(255, 255, 255)' },
  { variante: 'secondaire', fond: 'rgb(247, 247, 247)', texte: 'rgb(20, 20, 20)' },
  { variante: 'tertiaire', fond: 'rgb(247, 247, 247)', texte: 'rgb(20, 20, 20)' },
]) {
  test(`un lien ${variante} reste lisible au survol`, async ({ page }) => {
    await page.goto(ADRESSE);
    const lien = page.locator(`a.c-button--${variante}[href]`).first();
    await lien.hover();

    await expect(lien).toHaveCSS('background-color', fond);
    await expect(lien).toHaveCSS('color', texte);
  });
}

test('le focus clavier dessine un contour de 2 px, blanc sur fond sombre', async ({ page }) => {
  await page.goto(ADRESSE);
  // Le premier arrêt est le retour à la liste, le second le premier bouton
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  const premier = page.locator('.c-button').first();

  await expect(premier).toBeFocused();
  await expect(premier).toHaveCSS('outline-style', 'solid');
  await expect(premier).toHaveCSS('outline-width', '2px');

  const sombre = page.locator('.c-demo__exemple--sombre .c-button').first();
  await sombre.focus();
  await expect(sombre).toHaveCSS('outline-width', '2px');
  await expect(sombre).toHaveCSS('outline-color', 'rgb(255, 255, 255)');
});

test('chaque bouton activable offre au moins 44 px de haut au doigt', async ({ page }) => {
  await page.goto(ADRESSE);

  const resultat = await page.evaluate(() => {
    const boutons = Array.from(
      document.querySelectorAll<HTMLElement>('.c-button:not(:disabled, [aria-disabled="true"])'),
    );
    const trop_petits = boutons.filter((bouton) => {
      bouton.scrollIntoView({ block: 'center' });
      const { left, width, top, height } = bouton.getBoundingClientRect();
      // 21 px de part et d'autre du milieu : hors du dessin en taille 40, dans la zone tactile
      return [-21, 21].some(
        (ecart) => !bouton.contains(document.elementFromPoint(left + width / 2, top + height / 2 + ecart)),
      );
    });
    return { essayes: boutons.length, trop_petits: trop_petits.map((b) => `${b.className} « ${b.textContent} »`) };
  });

  expect(resultat.essayes).toBeGreaterThan(9);
  expect(resultat.trop_petits).toEqual([]);
});
