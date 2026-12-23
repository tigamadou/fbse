import { expect, test } from '@playwright/test';
import { ADRESSES_DISPONIBLES, adressesEnEchec } from '../outils/adresses';
import { attendreHydratation } from '../outils/hydratation';

test('le contrôle accepte une adresse servie, en FR et en EN', async ({ request }) => {
  expect(await adressesEnEchec(request, '/')).toEqual([]);
});

test('le contrôle rejette une adresse absente', async ({ request }) => {
  expect(await adressesEnEchec(request, '/adresse-absente')).toEqual([
    '/adresse-absente : 404',
    '/en/adresse-absente : 404',
  ]);
});

test('le contrôle rejette une adresse redirigée', async ({ request }) => {
  expect(await adressesEnEchec(request, '/fr')).toContain('/fr : 308');
});

test('toute adresse disponible répond 200, en FR et en EN', async ({ request }) => {
  const echecs: string[] = [];
  for (const chemin of ADRESSES_DISPONIBLES) echecs.push(...(await adressesEnEchec(request, chemin)));

  expect(echecs).toEqual([]);
});

for (const { adresse, libelle, cible } of [
  { adresse: '/', libelle: 'Actualités', cible: '/actualites' },
  { adresse: '/en', libelle: 'News', cible: '/en/actualites' },
]) {
  test(`Actualités est dans l’en-tête et mène à sa page (${adresse})`, async ({ page }) => {
    await page.goto(adresse);
    const entete = page.getByRole('banner');
    const lien = entete.getByRole('link', { name: libelle });
    // Sous 1280 px, le lien est dans le menu
    const montrerLien = async () => {
      if (page.viewportSize()!.width >= 1280) return;
      const menu = entete.getByRole('button', { name: 'Menu' });
      await attendreHydratation(menu);
      await menu.click();
    };

    await montrerLien();
    await lien.click();
    await expect(page).toHaveURL(cible);

    await montrerLien();
    await expect(lien).toHaveAttribute('aria-current', 'page');
  });
}
