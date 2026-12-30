import { expect, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';
import { zonesTropPetites } from '../../outils/zone-tactile';

const ADRESSE = '/demo/composants/c-participant-list';
const cartes = (page: Page, cas: string) => page.locator(`[data-cas="${cas}"] .c-participant-list__carte`);

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-participant-list');
});

test('une à quatre colonnes selon la largeur', async ({ page }) => {
  await page.goto(ADRESSE);
  const colonnes = await cartes(page, 'joueurs').evaluateAll(
    (liste) => new Set(liste.map((c) => Math.round(c.getBoundingClientRect().x))).size,
  );
  const largeur = page.viewportSize()!.width;

  expect(colonnes).toBe(largeur >= 1440 ? 4 : largeur >= 1024 ? 3 : largeur >= 768 ? 2 : 1);
});

test('les liens d’une carte offrent au moins 44 px au doigt', async ({ page }) => {
  await page.goto(ADRESSE);

  // Un joueur : son profil et sa team ; une team : elle seule
  for (const [cas, nombre] of [
    ['joueurs', 2],
    ['teams', 1],
  ] as const) {
    const liens = await cartes(page, cas).first().getByRole('link').all();

    expect(liens).toHaveLength(nombre);
    expect(await zonesTropPetites(liens)).toEqual([]);
  }
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('les participants et leurs liens sont là', async ({ page }) => {
    await page.goto(ADRESSE);

    await expect(cartes(page, 'joueurs').getByRole('link', { name: 'Pseudo1', exact: true })).toBeVisible();
  });
});
