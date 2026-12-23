import { expect, test } from '@playwright/test';
import { verifierAccessibilite } from '../../outils/accessibilite';

// Message de l'erreur que la démonstration lève : il ne doit jamais s'afficher
const SECRET = 'SECRET-DE-DEMONSTRATION';

for (const { adresse, langue, titre, bouton, accueil } of [
  {
    adresse: '/demo/erreur',
    langue: 'fr',
    titre: 'Une erreur est survenue',
    bouton: 'Réessayer',
    accueil: 'Accueil FBSE',
  },
  {
    adresse: '/en/demo/erreur',
    langue: 'en',
    titre: 'Something went wrong',
    bouton: 'Try again',
    accueil: 'FBSE home',
  },
]) {
  test.describe(adresse, () => {
    test('page d’erreur habillée, dans la langue, accessible et sans débordement', async ({ page }, info) => {
      await page.goto(adresse);

      await expect(page.getByRole('heading', { level: 1, name: titre })).toBeVisible();
      await expect(page.getByRole('button', { name: bouton })).toBeVisible();
      await expect(page.getByRole('banner').getByRole('link', { name: accueil })).toBeVisible();
      await expect(page.getByRole('contentinfo')).toBeVisible();
      await expect(page.locator('html')).toHaveAttribute('lang', langue);
      await expect(page).toHaveTitle(`${titre} — FBSE`);
      await verifierAccessibilite(page);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth),
      ).toBe(0);
      await page.screenshot({
        path: `resultats/captures/erreur-${langue}-${info.project.name}.png`,
        fullPage: true,
      });
    });

    test('le message de l’erreur n’apparaît nulle part dans la page', async ({ page }) => {
      await page.goto(adresse);
      await expect(page.getByRole('heading', { level: 1, name: titre })).toBeVisible();

      // Tout le DOM de la page, éléments cachés et attributs compris. Seuls en sont écartés les scripts et la surcouche
      // « nextjs-portal » du serveur de développement, qui montre l'erreur au développeur et n'existe pas une fois compilé
      const contenu = await page.evaluate(() =>
        Array.from(document.querySelectorAll('body > :not(nextjs-portal, script)'), (bloc) => bloc.outerHTML).join(''),
      );
      expect(contenu).toContain('c-site-header');
      expect(contenu).not.toContain(SECRET);
      expect(await page.title()).not.toContain(SECRET);
    });

    test(`« ${bouton} » relance un rendu du serveur`, async ({ page }) => {
      await page.goto(adresse);
      const relance = page.waitForRequest(
        (requete) => new URL(requete.url()).pathname === adresse && requete.headers()['rsc'] === '1',
      );

      await page.getByRole('button', { name: bouton }).click();

      expect((await (await relance).response())?.ok()).toBe(true);
      // Le rendu échoue de nouveau : la page d'erreur reste
      await expect(page.getByRole('heading', { level: 1, name: titre })).toBeVisible();
    });
  });
}

test('la liste des composants ne la mentionne pas', async ({ page }) => {
  await page.goto('/demo/composants');

  await expect(page.getByRole('link', { name: 'c-button' })).toBeVisible();
  await expect(page.locator('a[href$="/demo/erreur"]')).toHaveCount(0);
});
