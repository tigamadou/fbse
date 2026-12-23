import { expect, test } from '@playwright/test';
import { verifierPageDemo } from '../../outils/demo';

test('la page de mesure est accessible et sans débordement, en FR et en EN', async ({ page }, info) => {
  await verifierPageDemo(page, info, '/demo/mesure', 'mesure');
});

for (const { adresse, langue, envoyer, partager } of [
  { adresse: '/demo/mesure', langue: 'FR', envoyer: 'Envoyer le message', partager: 'Partager' },
  { adresse: '/en/demo/mesure', langue: 'EN', envoyer: 'Send message', partager: 'Share' },
]) {
  test(`la page de mesure réunit habillage, formulaire et partage, en ${langue}`, async ({ page }) => {
    await page.goto(adresse);

    const contenu = page.getByRole('main');
    await expect(contenu).toHaveCount(1);
    await expect(page.getByRole('banner')).toBeVisible();
    await expect(page.getByRole('contentinfo')).toBeVisible();
    await expect(contenu.getByRole('button', { name: envoyer })).toBeVisible();
    await expect(contenu.getByRole('link', { name: partager, exact: true })).toBeVisible();
  });
}
