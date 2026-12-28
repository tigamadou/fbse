import { expect, type Locator, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';
import { zonesTropPetites } from '../../outils/zone-tactile';

const ADRESSE = '/demo/composants/c-tournament-directory';

const lignes = (page: Page) => page.locator('.c-tournament-directory__ligne');
const dans = (ligne: Locator, element: string) => ligne.locator(`.c-tournament-directory__${element}`);
const largeur = (page: Page) => page.viewportSize()!.width;

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-tournament-directory');
});

test('chaque ligne liée offre au moins 44 px, et le reste de la ligne mène aussi au tournoi', async ({ page }) => {
  await page.goto(ADRESSE);
  const liens = lignes(page).getByRole('link');

  expect(await zonesTropPetites(await liens.all())).toEqual([]);
  // « force » : le lien étendu à la ligne reçoit l'appui à la place du texte, c'est voulu
  await dans(lignes(page).first(), 'inscrits').click({ force: true });
  await expect(page).toHaveURL(`${ADRESSE}?tournoi=termine`);
});

test('au clavier, l’anneau de focus entoure la ligne', async ({ page }) => {
  await page.goto(ADRESSE);
  const lien = lignes(page).first().getByRole('link');
  await lien.focus();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');

  await expect(lien).toBeFocused();
  expect(await lien.evaluate((a) => getComputedStyle(a, '::after').outlineStyle)).toBe('solid');
});

test('sous 768 px, le département et le format sont masqués et le statut est sous le nom', async ({ page }) => {
  test.skip(largeur(page) >= 768, 'Colonnes à partir de 768 px');
  await page.goto(ADRESSE);
  const ligne = lignes(page).nth(1);

  for (const element of ['departement', 'format', 'origine']) await expect(dans(ligne, element)).toBeHidden();
  const nom = (await dans(ligne, 'nom').boundingBox())!;
  const statut = (await dans(ligne, 'statut').boundingBox())!;
  expect(statut.y).toBeGreaterThanOrEqual(nom.y + nom.height);
});

test('à partir de 1024 px, les colonnes sont alignées d’une ligne à l’autre', async ({ page }) => {
  test.skip(largeur(page) < 1024, 'Une rangée de colonnes à partir de 1024 px');
  await page.goto(ADRESSE);

  for (const element of ['date', 'code', 'nom', 'lieu', 'inscrits', 'statut']) {
    const bords = await dans(page.locator('.c-tournament-directory'), element).evaluateAll((cellules) =>
      cellules.map((cellule) => Math.round(cellule.getBoundingClientRect().x)),
    );
    expect(new Set(bords).size, element).toBe(1);
  }
});

test('à partir de 1024 px, la flèche n’est posée que sur les lignes liées', async ({ page }) => {
  test.skip(largeur(page) < 1024, 'Flèche à partir de 1024 px');
  await page.goto(ADRESSE);

  const rangees = await lignes(page).evaluateAll((elements) =>
    elements.map((element) => {
      const apres = getComputedStyle(element, '::after');
      return { liee: element.querySelector('a') !== null, fleche: apres.display !== 'none' && apres.content === '"→"' };
    }),
  );

  expect(rangees.filter(({ liee }) => !liee)).toHaveLength(1);
  expect(rangees.map(({ fleche }) => fleche)).toEqual(rangees.map(({ liee }) => liee));
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('les liens sont là, sauf pour le tournoi sans page', async ({ page }) => {
    await page.goto(ADRESSE);

    await expect(lignes(page).getByRole('link')).toHaveCount((await lignes(page).count()) - 1);
  });
});
