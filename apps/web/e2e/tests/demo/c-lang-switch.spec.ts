import { expect, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';
import { zonesTropPetites } from '../../outils/zone-tactile';

const ADRESSE = '/demo/composants/c-lang-switch';

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-lang-switch');
});

test('FR et EN offrent au moins 44 px sur 44 au doigt, sur fond clair et sombre', async ({ page }) => {
  await page.goto(ADRESSE);
  const liens = await page.locator('.c-lang-switch__lien:visible').all();

  expect(liens).toHaveLength(4);
  expect(await zonesTropPetites(liens)).toEqual([]);
});

// Contrôle de l'outil lui-même, sur une page écrite ici : les deux axes ne voient pas un voisin qui mord sur un coin
test('l’outil de zone tactile refuse une cible dont un coin est recouvert', async ({ page }) => {
  const carre = (x: number, y: number, cote: number) =>
    `position:fixed;left:${x}px;top:${y}px;width:${cote}px;height:${cote}px;padding:0;border:0`;
  const bouton = page.getByRole('button', { name: 'cible' });

  await page.setContent(`<button style="${carre(100, 100, 44)}">cible</button>`);
  expect(await zonesTropPetites([bouton])).toEqual([]);

  for (const [coin, x, y] of [
    ['haut-gauche', -1, -1],
    ['haut-droite', 1, -1],
    ['bas-gauche', -1, 1],
    ['bas-droite', 1, 1],
  ] as const) {
    // Un carré de 12 px sur le coin visé, hors des deux axes
    await page.setContent(
      `<button style="${carre(100, 100, 44)}">cible</button><div style="${carre(116 + x * 16, 116 + y * 16, 12)}"></div>`,
    );

    expect(await zonesTropPetites([bouton])).toEqual([`cible : 44 × 44, coins recouverts : ${coin}`]);
  }
});

// En développement, l’indicateur de Next s’élargit sur le bas gauche de l’écran à chaque compilation
test('l’outil de zone tactile ignore l’indicateur de développement de Next', async ({ page }) => {
  const fixe = 'position:fixed;left:100px;top:100px;width:44px;height:44px';
  await page.setContent(
    `<button style="${fixe};padding:0;border:0">cible</button><nextjs-portal style="${fixe};display:block"></nextjs-portal>`,
  );

  expect(await zonesTropPetites([page.getByRole('button', { name: 'cible' })])).toEqual([]);
});

test('aucune erreur d’hydratation, paramètres gardés d’une langue à l’autre', async ({ page }) => {
  const erreurs: string[] = [];
  page.on('console', (message) => {
    if (/hydrat/i.test(message.text())) erreurs.push(message.text());
  });
  page.on('pageerror', (erreur) => erreurs.push(erreur.message));

  await page.goto(`${ADRESSE}?a=1`);
  await page.getByRole('link', { name: 'EN – English' }).first().click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page).toHaveURL(new RegExp(`/en${ADRESSE}\\?a=1$`));

  await page.getByRole('link', { name: 'FR – Français' }).first().click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
  await expect(page).toHaveURL(new RegExp(`${ADRESSE}\\?a=1$`));
  expect(erreurs).toEqual([]);
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('le serveur rend déjà les paramètres', async ({ page }) => {
    await page.goto(`${ADRESSE}?a=1`);

    await expect(page.getByRole('link', { name: 'EN – English' }).first()).toHaveAttribute('href', `/en${ADRESSE}?a=1`);
  });
});
