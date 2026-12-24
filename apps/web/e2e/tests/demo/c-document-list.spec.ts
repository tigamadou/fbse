import { expect, type Locator, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';
import { zonesTropPetites } from '../../outils/zone-tactile';

const ADRESSE = '/demo/composants/c-document-list';
const exemple = (page: Page, rang = 0) => page.locator('.c-document-list').nth(rang);
const boite = async (cible: Locator) => (await cible.boundingBox())!;
const abscisses = (cibles: Locator) =>
  cibles.evaluateAll((toutes) => toutes.map((e) => Math.round(e.getBoundingClientRect().x)));
/** Pastilles dont le texte dépasse ou passe à la ligne. */
const coupees = (cibles: Locator) =>
  cibles.evaluateAll((toutes) =>
    toutes
      .filter((e) => e.scrollWidth > e.clientWidth || e.getBoundingClientRect().height > 48)
      .map((e) => e.textContent),
  );

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-document-list');
});

test('les familles et les lignes offrent 44 px', async ({ page }) => {
  await page.goto(ADRESSE);
  const premier = exemple(page);

  expect(
    await zonesTropPetites([
      ...(await premier.locator('.c-document-list__filtre').all()),
      ...(await premier.locator('.c-document-list__lien').all()),
    ]),
  ).toEqual([]);
});

test('à partir de 1024 px, familles à gauche et actions alignées d’une famille à l’autre', async ({ page }) => {
  test.skip(page.viewportSize()!.width < 1024, 'grand écran seulement');
  await page.goto(ADRESSE);
  const premier = exemple(page);
  const nav = await boite(premier.locator('.c-document-list__familles'));
  const groupes = await boite(premier.locator('.c-document-list__groupes'));

  expect(nav.x + nav.width).toBeLessThanOrEqual(groupes.x);
  // La taille est calée à droite : c'est son bord droit qui s'aligne
  for (const colonne of ['version', 'date', 'action']) {
    expect(new Set(await abscisses(premier.locator(`.c-document-list__${colonne}`))).size, colonne).toBe(1);
  }
  await expect(premier.locator('.c-document-list__telecharger').first()).toBeVisible();
  // Le nom de la famille court sur toutes les colonnes, sur une ligne
  expect((await boite(premier.locator('.c-document-list__famille').first())).width).toBe(groupes.width);
});

test('sous /en, la mention de langue ne décale pas les cases de la ligne', async ({ page }) => {
  await page.goto(`/en${ADRESSE}`);
  const lien = exemple(page).locator('.c-document-list__lien').first();
  const milieu = async (classe: string) => {
    const { y, height } = await boite(lien.locator(`.c-document-list__${classe}`));
    return y + height / 2;
  };
  const tuile = await milieu('format');

  if (page.viewportSize()!.width < 1024) return;
  for (const classe of ['version', 'date', 'taille', 'action']) {
    expect(Math.abs((await milieu(classe)) - tuile), classe).toBeLessThanOrEqual(2);
  }
});

test('sous 1024 px, familles sur une rangée au-dessus de la liste', async ({ page }) => {
  test.skip(page.viewportSize()!.width >= 1024, 'petit écran seulement');
  await page.goto(ADRESSE);
  const premier = exemple(page);
  const filtres = premier.locator('.c-document-list__filtre');
  const ordonnees = await filtres.evaluateAll((tous) => tous.map((e) => Math.round(e.getBoundingClientRect().y)));
  const nav = await boite(premier.locator('.c-document-list__familles'));
  const groupes = await boite(premier.locator('.c-document-list__groupes'));

  expect(new Set(ordonnees).size).toBe(1);
  expect(await coupees(filtres)).toEqual([]);
  expect(nav.y + nav.height).toBeLessThanOrEqual(groupes.y);
  expect((await boite(premier.getByRole('search'))).width).toBe(groupes.width);
});
