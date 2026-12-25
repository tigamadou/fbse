import { expect, type Page, test } from '@playwright/test';
import { verifierDemo, verifierPageDemo } from '../../outils/demo';
import { attendreHydratation } from '../../outils/hydratation';
import { zonesTropPetites } from '../../outils/zone-tactile';

const ADRESSE = '/demo/composants/c-legal-layout';
const LONGUE = `${ADRESSE}?etat=longue`;

const petit = (page: Page) => page.viewportSize()!.width < 1024;
const resume = (page: Page) => page.locator('.c-legal-layout__resume');
/** Les entrées affichées : celles de la variante montrée à cette largeur. */
const entrees = (page: Page) => page.locator('.c-legal-layout__entree').filter({ visible: true });
const courantes = (page: Page) =>
  page.locator('.c-legal-layout__entree[aria-current="location"]').filter({ visible: true });
const bouton = (page: Page) => page.getByRole('button', { name: 'Imprimer ou enregistrer en PDF' });
const ouvrirSommaire = async (page: Page) => {
  if (petit(page)) await resume(page).click();
};

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-legal-layout');
});

test('chaque état : accessible, sans débordement, en FR et EN', async ({ page }, info) => {
  test.slow();
  for (const etat of ['validee', 'non-traduite', 'longue', 'article-unique']) {
    await verifierPageDemo(page, info, `${ADRESSE}?etat=${etat}`, `c-legal-layout-${etat}`);
  }
});

test('un seul sommaire annoncé, repliable sous 1024 px, fixe au-delà', async ({ page }) => {
  await page.goto(ADRESSE);
  await expect(page.getByRole('navigation', { name: 'Sommaire' })).toHaveCount(1);

  if (petit(page)) {
    await expect(resume(page)).toHaveText('Sommaire · 5 articles');
    await expect(entrees(page)).toHaveCount(0);
    await resume(page).click();
  } else {
    await expect(resume(page)).toBeHidden();
  }

  await expect(entrees(page)).toHaveCount(5);
});

test('le sommaire s’emploie au clavier', async ({ page }) => {
  await page.goto(ADRESSE);
  if (petit(page)) {
    await resume(page).focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Tab');
  } else {
    await entrees(page).first().focus();
  }
  await page.keyboard.press('Tab');
  await expect(entrees(page).nth(1)).toBeFocused();
  await page.keyboard.press('Enter');

  await expect(page).toHaveURL(/#accord-parental$/);
  await expect(page.locator('#accord-parental h2')).toBeInViewport();
});

test('une adresse avec ancre arrive sur l’article, titre visible', async ({ page }) => {
  await page.goto(`${LONGUE}#article-6`);
  const titre = page.locator('#article-6 h2');

  await expect(titre).toBeInViewport();
  const { y } = (await titre.boundingBox())!;
  expect(y).toBeGreaterThanOrEqual(0);
  expect(y).toBeLessThan(page.viewportSize()!.height / 3);
});

test('l’article en cours est marqué pendant la lecture', async ({ page }) => {
  await page.goto(LONGUE);
  await attendreHydratation(page.locator('.c-legal-layout__entree').first());
  await ouvrirSommaire(page);

  await page.locator('#article-6').evaluate((article) => article.scrollIntoView());
  await expect(courantes(page)).toHaveCount(1);
  await expect(courantes(page)).toHaveAttribute('href', '#article-6');

  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect(courantes(page)).toHaveCount(1);
  await expect(courantes(page)).toHaveAttribute('href', '#article-12');
});

test('à partir de 1024 px, le sommaire reste à l’écran', async ({ page }) => {
  test.skip(petit(page), 'grand écran seulement');
  await page.goto(LONGUE);

  await page.locator('.c-legal-layout__colonne').evaluate((colonne) => colonne.scrollIntoView({ block: 'end' }));

  await expect(page.locator('.c-legal-layout__sommaire')).toBeInViewport();
  await expect(page.locator('.c-legal-layout__sommaire-titre')).toBeInViewport();
});

test('cibles de 44 px', async ({ page }) => {
  await page.goto(ADRESSE);
  await expect(bouton(page)).toBeVisible();
  await ouvrirSommaire(page);

  expect(
    await zonesTropPetites([
      ...(await page.locator('.c-category-filter__lien').all()),
      ...(await entrees(page).all()),
      ...(petit(page) ? [resume(page)] : []),
      bouton(page),
      ...(await page.locator('.c-demo-legal__etat').all()),
    ]),
  ).toEqual([]);
});

test('le bouton ouvre l’impression', async ({ page }) => {
  await page.addInitScript(() => {
    const fenetre = window as unknown as { impressions: number };
    fenetre.impressions = 0;
    window.print = () => void (fenetre.impressions += 1);
  });
  await page.goto(ADRESSE);

  await bouton(page).click();

  expect(await page.evaluate(() => (window as unknown as { impressions: number }).impressions)).toBe(1);
});

test('la place du bouton est réservée', async ({ page }) => {
  await page.goto(ADRESSE);
  const place = page.locator('.c-legal-layout__actions');

  await expect(place).toHaveCSS('min-height', '44px');
  await expect(bouton(page)).toBeVisible();
  expect((await place.boundingBox())!.height).toBe(44);
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('contenu, sélecteur et sommaire fonctionnent, sans bouton ni marque', async ({ page }) => {
    await page.goto(ADRESSE);

    await expect(page.locator('.c-legal-layout__titre-article')).toHaveCount(5);
    await expect(page.getByRole('navigation', { name: 'Documents légaux' }).getByRole('link')).toHaveCount(4);
    await ouvrirSommaire(page);
    await entrees(page).nth(2).click();
    await expect(page).toHaveURL(/#affichage-public$/);
    await expect(page.locator('#affichage-public h2')).toBeInViewport();
    await expect(page.getByRole('button', { name: 'Imprimer ou enregistrer en PDF' })).toHaveCount(0);
    await expect(page.locator('[aria-current="location"]')).toHaveCount(0);
  });
});

test('les titres du sommaire s’alignent, sous un numéro à un ou deux chiffres', async ({ page }) => {
  await page.goto(LONGUE);
  await ouvrirSommaire(page);

  const abscisses = await entrees(page).evaluateAll((liens) =>
    liens.map((lien) => Math.round(lien.lastElementChild!.getBoundingClientRect().x)),
  );
  expect(new Set(abscisses).size).toBe(1);
});

test('sous 1024 px, le sommaire et la colonne ont la même largeur', async ({ page }) => {
  test.skip(!petit(page), 'petit écran seulement');
  await page.goto(ADRESSE);

  const largeur = async (classe: string) => (await page.locator(`.c-legal-layout__${classe}`).boundingBox())!.width;
  expect(await largeur('sommaire')).toBe(await largeur('colonne'));
});
