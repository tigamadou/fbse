import { expect, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';
import { zonesTropPetites } from '../../outils/zone-tactile';

const ADRESSE = '/demo/composants/c-tournament-rules';
const document_ = (page: Page) =>
  page.locator('[data-cas="complet"]').getByRole('link', { name: /^Règlement complet/ });

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-tournament-rules');
});

test('le document se télécharge, sur au moins 44 px, en pleine largeur sous 768 px', async ({ page }) => {
  await page.goto(ADRESSE);

  await expect(document_(page)).toHaveAttribute('download', '');
  // Le fichier de démonstration est réellement servi : le lien ne mène pas à une 404
  const href = (await document_(page).getAttribute('href'))!;
  expect((await page.request.get(href)).status()).toBe(200);
  expect(await zonesTropPetites([document_(page)])).toEqual([]);
  const lien = (await document_(page).boundingBox())!;
  const bloc = (await page.locator('[data-cas="complet"] .c-tournament-rules').boundingBox())!;
  if (page.viewportSize()!.width < 768) expect(Math.abs(lien.width - bloc.width)).toBeLessThan(1);
  else expect(lien.width).toBeLessThan(bloc.width);
});
