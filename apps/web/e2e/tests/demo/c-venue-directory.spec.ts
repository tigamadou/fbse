import { expect, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';
import { zonesTropPetites } from '../../outils/zone-tactile';

const ADRESSE = '/demo/composants/c-venue-directory';
const largeur = (page: Page) => page.viewportSize()!.width;
const cartes = (page: Page) => page.locator('.c-venue-directory__carte');

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-venue-directory');
});

test('sous 768 px, une ligne : vignette, nom, ville, postes, tournois', async ({ page }) => {
  test.skip(largeur(page) >= 768, 'mise en page mobile');
  await page.goto(ADRESSE);
  const carte = cartes(page).first();

  await expect(carte.locator('.c-venue-directory__info--departement')).toBeHidden();
  await expect(carte.locator('.c-venue-directory__info--places')).toBeHidden();
  const vignette = (await carte.locator('.c-venue-directory__image').boundingBox())!;
  expect([vignette.width, vignette.height]).toEqual([72, 56]);
  const nom = (await carte.locator('h2').boundingBox())!;
  expect(nom.x).toBeGreaterThanOrEqual(vignette.x + vignette.width);
  const ville = (await carte.locator('.c-venue-directory__info--ville').boundingBox())!;
  const postes = (await carte.locator('.c-venue-directory__info--postes').boundingBox())!;
  expect(Math.abs(postes.y - ville.y)).toBeLessThan(2);
});

test('à partir de 768 px, des cartes complètes sur 2, 3 puis 4 colonnes', async ({ page }) => {
  test.skip(largeur(page) < 768, 'mise en page large');
  await page.goto(ADRESSE);

  await expect(cartes(page).first().locator('.c-venue-directory__info--departement')).toBeVisible();
  await expect(cartes(page).first().locator('.c-venue-directory__info--places')).toBeVisible();
  // Le texte des listes est en retrait de la carte, comme le nom
  const carte = cartes(page).first();
  const gauche = async (classe: string) => (await carte.locator(`.${classe}`).first().boundingBox())!.x;
  const nom = await gauche('c-venue-directory__lien');
  expect(await gauche('c-venue-directory__info--ville')).toBeCloseTo(nom, 0);
  expect(await gauche('c-venue-directory__info--places')).toBeCloseTo(nom, 0);
  const boites = await cartes(page).evaluateAll((elements) => elements.map((e) => e.getBoundingClientRect().top));
  const colonnes = largeur(page) >= 1440 ? 4 : largeur(page) >= 1024 ? 3 : 2;
  expect(boites.filter((haut) => haut === boites[0])).toHaveLength(colonnes);
});

test('la carte entière se touche', async ({ page }) => {
  await page.goto(ADRESSE);
  const liens = await page.locator('.c-venue-directory__lien').all();

  expect(liens).toHaveLength(5);
  expect(await zonesTropPetites(liens)).toEqual([]);
});

test('le séparateur « · » : après la ville sous 768 px, entre deux voisins au-delà', async ({ page }) => {
  await page.goto(ADRESSE);
  // Pour chaque liste, les éléments affichés et ce que dessine leur « ::before »
  const listes = await page.locator('.c-venue-directory__lieu, .c-venue-directory__chiffres').evaluateAll((elements) =>
    elements.map((liste) =>
      Array.from(liste.children)
        .filter((element) => element.checkVisibility())
        .map((element) => ({
          ville: element.classList.contains('c-venue-directory__info--ville'),
          dessine: getComputedStyle(element, '::before').content,
        })),
    ),
  );

  // Des listes d'au moins deux éléments affichés : sans quoi rien ne serait vérifié entre voisins
  expect(listes.some((liste) => liste.length > 1)).toBe(true);
  for (const liste of listes) {
    const attendu = liste.map(({ ville }, rang) => {
      const sans = largeur(page) < 768 ? ville : rang === 0;
      return sans ? 'none' : '" · "';
    });
    expect(liste.map(({ dessine }) => dessine)).toEqual(attendu);
  }
});
