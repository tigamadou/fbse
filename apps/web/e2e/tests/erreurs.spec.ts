import { expect, test } from '@playwright/test';
import { verifierAccessibilite } from '../outils/accessibilite';

for (const { adresse, langue, titre, accueil, cible } of [
  { adresse: '/inconnu', langue: 'fr', titre: 'Page introuvable', accueil: 'Retour à l’accueil', cible: '/' },
  { adresse: '/en/inconnu', langue: 'en', titre: 'Page not found', accueil: 'Back to home', cible: '/en' },
  { adresse: '/a/b/c', langue: 'fr', titre: 'Page introuvable', accueil: 'Retour à l’accueil', cible: '/' },
  { adresse: '/tournois', langue: 'fr', titre: 'Page introuvable', accueil: 'Retour à l’accueil', cible: '/' },
]) {
  test(`404 sur ${adresse}, habillée`, async ({ page, request }, info) => {
    const reponse = await page.goto(adresse);

    expect(reponse?.status()).toBe(404);
    await expect(page.locator('html')).toHaveAttribute('lang', langue);
    await expect(page.getByRole('heading', { level: 1, name: titre })).toBeVisible();
    await expect(page).toHaveTitle(`${titre} — FBSE`);
    await expect(page.getByRole('banner')).toBeVisible();
    await expect(page.getByRole('contentinfo')).toBeVisible();
    const lien = page.getByRole('main').getByRole('link', { name: accueil });
    await expect(lien).toHaveAttribute('href', cible);
    expect((await request.get(cible, { maxRedirects: 0 })).status()).toBe(200);
    await verifierAccessibilite(page);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth),
    ).toBe(0);
    await page.screenshot({
      path: `resultats/captures/404${adresse.replaceAll('/', '-')}-${info.project.name}.png`,
      fullPage: true,
    });
  });
}

test('FR / EN d’une 404 garde l’adresse et les paramètres', async ({ page }) => {
  await page.goto('/inconnu?a=1');
  const [reponse] = await Promise.all([
    page.waitForResponse((r) => r.url().endsWith('/en/inconnu?a=1')),
    page.getByRole('contentinfo').getByRole('link', { name: 'EN – English' }).click(),
  ]);

  expect(reponse.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible();
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('le texte de la 404 est visible', async ({ page }) => {
    const reponse = await page.goto('/en/inconnu');

    expect(reponse?.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible();
    await expect(page.getByRole('main').getByRole('link', { name: 'Back to home' })).toBeVisible();
  });
});
