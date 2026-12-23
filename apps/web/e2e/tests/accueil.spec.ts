import { expect, test } from '@playwright/test';
import { verifierAccessibilite } from '../outils/accessibilite';

// La page provisoire reste en français sous /en : seuls son adresse et l'attribut « lang » changent
for (const { adresse, capture } of [
  { adresse: '/', capture: 'accueil' },
  { adresse: '/en', capture: 'accueil-en' },
]) {
  test.describe(adresse, () => {
    test("affiche l'état de l'API", async ({ page }, info) => {
      await page.goto(adresse);

      await expect(page.getByRole('heading', { level: 1, name: 'FBSE' })).toBeVisible();
      await expect(page.getByText('API disponible')).toBeVisible();
      await page.screenshot({ path: `resultats/captures/${capture}-${info.project.name}.png`, fullPage: true });
    });

    test('ne défile pas horizontalement', async ({ page }) => {
      await page.goto(adresse);

      const debordement = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(debordement).toBe(0);
    });
  });
}

test('respecte les règles WCAG 2.1 AA', async ({ page }) => {
  await page.goto('/');

  await verifierAccessibilite(page);
});

test('charge la police Geist depuis le site', async ({ page }) => {
  const polices: string[] = [];
  page.on('response', (reponse) => {
    if (reponse.ok() && reponse.url().endsWith('.woff2')) polices.push(new URL(reponse.url()).pathname);
  });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);

  expect(polices.filter((chemin) => chemin.startsWith('/fonts/Geist-'))).not.toEqual([]);
  expect(await page.evaluate(() => document.fonts.check('16px Geist'))).toBe(true);
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test("affiche l'état de l'API", async ({ page }) => {
    await page.goto('/');

    await expect(page.getByText('API disponible')).toBeVisible();
  });
});
