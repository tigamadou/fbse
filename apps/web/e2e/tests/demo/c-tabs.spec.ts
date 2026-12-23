import { expect, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';

const ADRESSE = '/demo/composants/c-tabs';

const liens = (page: Page, nom: string) => page.getByRole('navigation', { name: nom });

test('démonstration conforme', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-tabs');
});

test('chaque onglet-lien mène à son adresse', async ({ page }) => {
  await page.goto(ADRESSE);
  const barre = liens(page, 'Sections du tournoi');

  await barre.getByRole('link', { name: 'Participants' }).click();

  await expect(page).toHaveURL(/\?onglet=participants$/);
  await expect(barre.getByRole('link', { name: 'Participants' })).toHaveAttribute('aria-current', 'page');
  await expect(barre.locator('[aria-current]')).toHaveCount(1);
});

test('le compteur est toujours lu, et visible à partir de 768 px', async ({ page }, info) => {
  await page.goto(ADRESSE);
  const onglet = liens(page, 'Sections du tournoi').getByRole('link', { name: 'Participants' });
  const compteur = onglet.locator('.c-tabs__compteur');

  await expect(onglet).toHaveAccessibleName(/^Participants\s*112$/);
  await expect(compteur).toHaveText('112');
  const boite = (await compteur.boundingBox())!;
  if (info.project.name === '375') {
    expect(boite.width).toBeLessThanOrEqual(1);
    expect(boite.height).toBeLessThanOrEqual(1);
  } else {
    await expect(compteur).toBeVisible();
    expect(boite.width).toBeGreaterThan(1);
    expect(boite.height).toBeGreaterThan(1);
  }
});

test('panneaux au clavier', async ({ page }) => {
  await page.goto(ADRESSE);
  // Le tablist n'existe qu'une fois le composant hydraté
  const barre = page.getByRole('tablist', { name: 'Détails du tournoi' });
  const onglets = barre.getByRole('tab');
  await expect(onglets).toHaveCount(3);
  await onglets.nth(0).focus();

  for (const [touche, rang] of [
    ['ArrowRight', 1],
    ['End', 2],
    ['ArrowRight', 0],
    ['ArrowLeft', 2],
    ['Home', 0],
  ] as const) {
    await page.keyboard.press(touche);
    await expect(onglets.nth(rang)).toBeFocused();
    await expect(onglets.nth(rang)).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByRole('tabpanel')).toHaveCount(1);
    await expect(page.getByRole('tabpanel')).toHaveAttribute(
      'id',
      (await onglets.nth(rang).getAttribute('aria-controls'))!,
    );
  }

  await page.keyboard.press('Tab');
  await expect(page.getByRole('tabpanel')).toBeFocused();
});

test('la barre défile sans faire défiler la page', async ({ page }, info) => {
  test.skip(info.project.name !== '375', 'les barres ne débordent que sur petit écran');
  await page.goto(ADRESSE);
  const liste = liens(page, 'Rubriques détaillées').locator('.c-tabs__liste');

  expect(await liste.evaluate((e) => e.scrollWidth > e.clientWidth)).toBe(true);
  const debordement = () =>
    page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(await debordement()).toBe(0);

  const onglets = page.getByRole('tablist').getByRole('tab');
  await expect(onglets).toHaveCount(3);
  await onglets.nth(0).focus();
  await expect(onglets.nth(2)).not.toBeInViewport({ ratio: 0.99 });
  await page.keyboard.press('End');

  await expect(onglets.nth(2)).toBeInViewport({ ratio: 0.99 });
  expect(await debordement()).toBe(0);
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('tous les panneaux sont visibles à la suite', async ({ page }) => {
    await page.goto(ADRESSE);

    for (const titre of ['Format de la compétition', 'Informations pratiques', 'Résultats et classements']) {
      await expect(page.getByRole('heading', { level: 3, name: titre })).toBeVisible();
    }
    await expect(page.getByText('Poules de quatre joueurs', { exact: false })).toBeVisible();
    await expect(page.getByText('Accueil des joueurs', { exact: false })).toBeVisible();
    await expect(page.getByText('Rien à afficher pour le moment.')).toBeVisible();
    await expect(page.getByRole('tab')).toHaveCount(0);
  });

  test("les liens d'onglets fonctionnent", async ({ page }) => {
    await page.goto(ADRESSE);

    await liens(page, 'Sections du tournoi').getByRole('link', { name: 'Calendrier' }).click();
    await expect(page).toHaveURL(/\?onglet=calendrier$/);

    await liens(page, 'Détails du tournoi').getByRole('link', { name: 'Informations pratiques' }).click();
    await expect(page).toHaveURL(/#.+-panneau-infos$/);
    await expect(page.getByRole('heading', { name: 'Informations pratiques' })).toBeInViewport();
  });
});
