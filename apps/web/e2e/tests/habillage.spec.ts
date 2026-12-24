import { expect, type Page, test } from '@playwright/test';
import { verifierAccessibilite } from '../outils/accessibilite';

// Rien ici sur l'API : elle est absente en profil « web », présente en CI

const debordement = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

/** Liens de la page vers le site, menu fermé compris, hors ancres ; `fichier` : à télécharger. */
const liens = (page: Page) =>
  page
    .locator('a[href]')
    .evaluateAll((ancres) =>
      (ancres as HTMLAnchorElement[])
        .filter((a) => a.origin === location.origin && !a.getAttribute('href')!.startsWith('#'))
        .map((a) => ({ adresse: a.pathname + a.search, fichier: a.hasAttribute('download') })),
    );

for (const { adresse, evitement } of [
  { adresse: '/', evitement: 'Aller au contenu' },
  { adresse: '/en', evitement: 'Skip to content' },
]) {
  test.describe(adresse, () => {
    test('le premier Tab montre le lien d’évitement, Entrée porte le focus au contenu', async ({ page }) => {
      await page.goto(adresse);
      const lien = page.getByRole('link', { name: evitement });
      await expect(lien).not.toBeInViewport();

      await page.keyboard.press('Tab');
      await expect(lien).toBeFocused();
      await expect(lien).toBeInViewport();

      await page.keyboard.press('Enter');
      await expect(page.locator('#contenu')).toBeFocused();
    });

    test('en-tête et pied présents, accessibles, sans débordement', async ({ page }, info) => {
      await page.goto(adresse);

      await expect(page.getByRole('banner')).toBeVisible();
      await expect(page.getByRole('contentinfo')).toBeVisible();
      await verifierAccessibilite(page);
      expect(await debordement(page)).toBe(0);
      await page.screenshot({
        path: `resultats/captures/habillage-${adresse === '/' ? 'fr' : 'en'}-${info.project.name}.png`,
        fullPage: true,
      });
      for (const width of [1279, 1280]) {
        await page.setViewportSize({ width, height: 800 });
        expect(await debordement(page), `à ${width}`).toBe(0);
      }
    });
  });
}

// Filtres, pages et fiches se multiplient : un seul rendu par modèle d'adresse, le statut de toutes
const modele = (adresse: string) => adresse.split('?')[0]!.replace(/\/actualites\/[^/]+$/, '/actualites/:slug');

test('aucun lien affiché ne mène ailleurs qu’en 200', async ({ page, request }) => {
  const aVoir = ['/', '/en'];
  const vus = new Set<string>();
  const ouverts = new Set<string>();
  const fichiers = new Set<string>();

  for (let adresse = aVoir.shift(); adresse !== undefined; adresse = aVoir.shift()) {
    if (vus.has(adresse)) continue;
    vus.add(adresse);

    const reponse = await request.get(adresse, { maxRedirects: 0 });
    expect(reponse.status(), adresse).toBe(200);

    // Un fichier à télécharger ne s'ouvre pas : son statut suffit
    if (fichiers.has(adresse) || ouverts.has(modele(adresse))) continue;
    ouverts.add(modele(adresse));
    await page.goto(adresse);
    const trouves = await liens(page);
    // Le test ne passe pas à vide : chaque page a au moins le sigle et le choix de la langue.
    // Le QR plein écran (écran 2e), sans en-tête ni pied, n'a que « Fermer »
    const minimum = /^(\/en)?\/qr\//.test(adresse) ? 1 : 3;
    expect(trouves.length, adresse).toBeGreaterThanOrEqual(minimum);
    for (const lien of trouves) {
      if (lien.fichier) fichiers.add(lien.adresse);
      aVoir.push(lien.adresse);
    }
  }

  expect([...vus]).toEqual(expect.arrayContaining(['/', '/en']));
});

test('FR / EN garde les paramètres', async ({ page }) => {
  await page.goto('/?a=1');
  await page.getByRole('contentinfo').getByRole('link', { name: 'EN – English' }).click();
  await expect(page).toHaveURL(/\/en\?a=1$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');

  await page.getByRole('contentinfo').getByRole('link', { name: 'FR – Français' }).click();
  await expect(page).toHaveURL(/\/\?a=1$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('l’habillage et FR / EN fonctionnent', async ({ page }) => {
    await page.goto('/?a=1');
    await expect(page.getByRole('banner').getByRole('link', { name: 'Accueil FBSE' })).toBeVisible();

    await page.getByRole('contentinfo').getByRole('link', { name: 'EN – English' }).click();

    await expect(page).toHaveURL(/\/en\?a=1$/);
    await expect(page.getByRole('banner').getByRole('link', { name: 'FBSE home' })).toBeVisible();
  });
});
