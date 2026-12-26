import { expect, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';
import { zonesTropPetites } from '../../outils/zone-tactile';

const ADRESSE = '/demo/composants/c-view-switch';

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-view-switch');
});

test('sous 768 px, la bascule disparaît', async ({ page }) => {
  test.skip(page.viewportSize()!.width >= 768, 'La bascule est montrée à partir de 768 px');
  await page.goto(ADRESSE);

  await expect(page.locator('.c-view-switch')).toBeHidden();
  await expect(page.getByRole('navigation', { name: 'Présentation' })).toHaveCount(0);
});

test('à partir de 768 px, « Cartes » mène à la vue cartes, avec des liens de 44 px', async ({ page }) => {
  test.skip(page.viewportSize()!.width < 768, 'La bascule est masquée sous 768 px');
  await page.goto(ADRESSE);
  const bascule = page.getByRole('navigation', { name: 'Présentation' });
  const cartes = bascule.getByRole('link', { name: 'Cartes' });

  expect(await zonesTropPetites([bascule.getByRole('link', { name: 'Tableau' }), cartes])).toEqual([]);
  await cartes.click();

  await expect(page).toHaveURL(`${ADRESSE}?vue=cartes`);
  await expect(cartes).toHaveAttribute('aria-current', 'true');
});
