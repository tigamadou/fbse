import { expect, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';

const ADRESSE = '/demo/composants/c-status';

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-status');
});

for (const { prefixe, libelles } of [
  {
    prefixe: '',
    libelles: ['À venir', 'Inscriptions ouvertes', 'En cours', 'En direct', 'Terminé', 'Annulé'],
  },
  { prefixe: '/en', libelles: ['Upcoming', 'Registration open', 'In progress', 'Live', 'Finished', 'Cancelled'] },
]) {
  test(`les six statuts sont lisibles, teintés et sur photo ${prefixe || '/fr'}`, async ({ page }) => {
    await page.goto(prefixe + ADRESSE);
    const statuts = page.locator('.c-demo__rangee .c-status');

    await expect(statuts).toHaveText([...libelles, ...libelles]);
    for (const statut of await statuts.all()) await expect(statut).toBeVisible();
  });
}
