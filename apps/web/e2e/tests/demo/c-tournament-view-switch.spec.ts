import { expect, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';
import { zonesTropPetites } from '../../outils/zone-tactile';

const ADRESSE = '/demo/composants/c-tournament-view-switch';

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-tournament-view-switch');
});

test('à toutes les largeurs, deux liens de 44 px qui mènent à l’autre vue', async ({ page }) => {
  await page.goto(ADRESSE);
  const bascule = page.getByRole('navigation', { name: 'Vue' }).first();
  const calendrier = bascule.getByRole('link', { name: 'Calendrier' });

  expect(await zonesTropPetites(await bascule.getByRole('link').all())).toEqual([]);
  await expect(bascule.getByRole('link', { name: 'Liste' })).toHaveAttribute('aria-current', 'true');
  await calendrier.click();

  await expect(page).toHaveURL('/calendrier');
});
