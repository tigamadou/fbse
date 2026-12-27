import { expect, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';
import { zonesTropPetites } from '../../outils/zone-tactile';

const ADRESSE = '/demo/composants/c-join-links';
const exemple = (page: Page, cas = 'complet') => page.locator(`[data-cas="${cas}"] .c-join-links`);
const liens = (page: Page, cas?: string) => exemple(page, cas).locator('.c-join-links__lien');
const partager = (page: Page) => exemple(page).getByRole('link', { name: 'Partager' });
const signaler = (page: Page) => exemple(page).getByRole('link', { name: 'Signaler un lien' });

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-join-links');
});

test('liens et boutons de 44 px', async ({ page }) => {
  await page.goto(ADRESSE);

  const cibles = [...(await liens(page).all()), ...(await liens(page, 'long').all()), partager(page), signaler(page)];
  expect(cibles).toHaveLength(11);
  expect(await zonesTropPetites(cibles)).toEqual([]);
});

test('au clavier : les liens dans l’ordre, puis Partager, puis Signaler', async ({ page }) => {
  await page.goto(ADRESSE);
  await liens(page).first().focus();

  for (const suivant of [liens(page).nth(1), liens(page).nth(2), partager(page), signaler(page)]) {
    await page.keyboard.press('Tab');
    await expect(suivant).toBeFocused();
  }
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  // Aucun clic : les liens mènent hors du site
  test('les liens courts et le plein écran de « Partager » sont intacts', async ({ page }) => {
    await page.goto(ADRESSE);

    for (const [rang, service] of ['wa', 'dc', 'fb'].entries()) {
      await expect(liens(page).nth(rang)).toHaveAttribute('href', `/k/tkc/${service}`);
      await expect(liens(page).nth(rang)).toHaveAttribute('rel', 'nofollow noopener noreferrer');
    }
    await expect(partager(page)).toHaveAttribute('href', '/qr/k/tkc');
  });
});
