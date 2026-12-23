import { expect, type Page, test } from '@playwright/test';
import { verifierAccessibilite } from '../../outils/accessibilite';
import { verifierDemo } from '../../outils/demo';
import { zonesTropPetites } from '../../outils/zone-tactile';

const ADRESSE = '/demo/composants/c-site-header';

// Le premier en-tête de la page est le complet ; le suivant, dans un exemple, suit le registre réel
const entete = (page: Page) => page.locator('header.c-site-header').first();
const debordement = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-site-header');
  await page.goto(ADRESSE);
  await entete(page).screenshot({ path: `resultats/captures/site-header-${info.project.name}.png` });
});

test('à 1279 px : 56 px de haut, liens et compte masqués', async ({ page }) => {
  await page.setViewportSize({ width: 1279, height: 800 });
  await page.goto(ADRESSE);

  expect((await entete(page).locator('.c-site-header__barre').boundingBox())?.height).toBe(56);
  await expect(entete(page).locator('.c-site-header__nav')).toBeHidden();
  await expect(entete(page).locator('.c-site-header__compte')).toBeHidden();
});

test('à 1280 px : 72 px de haut, sept liens visibles', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(ADRESSE);

  expect((await entete(page).locator('.c-site-header__barre').boundingBox())?.height).toBe(72);
  await expect(entete(page).getByRole('navigation').getByRole('link')).toHaveCount(7);
  for (const lien of await entete(page).getByRole('navigation').getByRole('link').all()) {
    await expect(lien).toBeVisible();
  }
});

test('aucun débordement à 768, 1024, 1279 et 1280 px en FR et en EN', async ({ page }) => {
  for (const adresse of [ADRESSE, `/en${ADRESSE}`]) {
    for (const width of [768, 1024, 1279, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(adresse);

      expect(await debordement(page), `${adresse} à ${width}`).toBe(0);
    }
  }
  const creer = await entete(page).getByRole('link', { name: 'Create an account' }).boundingBox();
  expect(creer && creer.x + creer.width).toBeLessThanOrEqual(1280);
});

test('à 1280 px, chaque lien de l’en-tête offre au moins 44 px sur 44 au doigt, en FR et en EN', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  for (const adresse of [ADRESSE, `/en${ADRESSE}`]) {
    await page.goto(adresse);
    const liens = await entete(page).locator('a:visible').all();

    // Sigle, sept rubriques, recherche, FR, EN, connexion et inscription
    expect(liens).toHaveLength(13);
    expect(await zonesTropPetites(liens), adresse).toEqual([]);
  }
});

test('à 1280 px, l’en-tête tient sur une ligne de 72 px en FR et en EN', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  for (const adresse of [ADRESSE, `/en${ADRESSE}`]) {
    await page.goto(adresse);
    const barre = (await entete(page).locator('.c-site-header__barre').boundingBox())!;
    const boites = await Promise.all(
      (await entete(page).locator('a:visible').all()).map(async (lien) => (await lien.boundingBox())!),
    );

    expect(barre.height).toBe(72);
    for (const boite of boites) {
      expect(boite.y).toBeGreaterThanOrEqual(barre.y);
      expect(boite.y + boite.height).toBeLessThanOrEqual(barre.y + barre.height);
      expect(boite.x + boite.width).toBeLessThanOrEqual(1280);
    }
    expect(await debordement(page), adresse).toBe(0);
  }
});

test.describe('menu', () => {
  test.use({ viewport: { width: 375, height: 812 } });

  const bouton = (page: Page) => entete(page).getByRole('button', { name: 'Menu' });
  const panneau = (page: Page) => entete(page).locator('.c-menu-mobile__panneau');

  async function ouvrir(page: Page, adresse = ADRESSE) {
    await page.goto(adresse);
    // « aria-expanded » n'est posé qu'après l'hydratation
    await expect(bouton(page)).toHaveAttribute('aria-expanded', 'false');
    await bouton(page).click();
    await expect(bouton(page)).toHaveAttribute('aria-expanded', 'true');
  }

  test('s’ouvre et se ferme par le bouton', async ({ page }, info) => {
    await ouvrir(page);
    await expect(panneau(page)).toBeVisible();
    await expect(panneau(page).getByRole('navigation').getByRole('link')).toHaveCount(7);
    await page.screenshot({ path: `resultats/captures/menu-${info.project.name}.png` });

    await bouton(page).click();

    await expect(panneau(page)).toBeHidden();
    await expect(bouton(page)).toHaveAttribute('aria-expanded', 'false');
  });

  test('Échap ferme et rend le focus au bouton', async ({ page }) => {
    await ouvrir(page);
    await page.keyboard.press('Tab');
    await page.keyboard.press('Escape');

    await expect(panneau(page)).toBeHidden();
    await expect(bouton(page)).toBeFocused();
    await expect(page.locator('[inert]')).toHaveCount(0);
  });

  test('ouvert : la page derrière est inerte et ne défile pas', async ({ page }) => {
    await ouvrir(page);

    await expect(page.locator('[inert] main')).toHaveCount(1);
    await page.mouse.move(200, 400);
    await page.mouse.wheel(0, 2000);
    await expect(page.locator('html')).toHaveCSS('overflow', 'hidden');
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  });

  test('au clavier : 30 Tab ne sortent jamais de l’en-tête', async ({ page }) => {
    await ouvrir(page);

    for (const touche of ['Tab', 'Shift+Tab']) {
      for (let i = 0; i < 30; i += 1) {
        await page.keyboard.press(touche);
        expect(await page.evaluate(() => Boolean(document.activeElement?.closest('header')))).toBe(true);
      }
    }
  });

  test('un lien suivi mène à son adresse et le menu est fermé au retour', async ({ page }) => {
    await ouvrir(page);
    await panneau(page).getByRole('link', { name: 'Jeux' }).click();
    await expect(page).toHaveURL(/\/jeux$/);

    await page.goBack();

    await expect(page).toHaveURL(new RegExp(`${ADRESSE}$`));
    await expect(panneau(page)).toBeHidden();
    await expect(page.locator('html')).not.toHaveClass(/is-menu-ouvert/);
  });

  test('passer de 1279 à 1280 ferme le menu et libère la page', async ({ page }) => {
    await page.setViewportSize({ width: 1279, height: 800 });
    await ouvrir(page);

    await page.setViewportSize({ width: 1280, height: 800 });

    await expect(panneau(page)).toBeHidden();
    await expect(page.locator('[inert]')).toHaveCount(0);
    await expect(entete(page).getByRole('link', { name: 'Accueil FBSE' })).toBeFocused();
  });

  test('ouvert, aucune erreur axe ni débordement', async ({ page }) => {
    for (const adresse of [ADRESSE, `/en${ADRESSE}`]) {
      for (const width of [375, 1024, 1279]) {
        await page.setViewportSize({ width, height: 800 });
        await ouvrir(page, adresse);

        await verifierAccessibilite(page);
        expect(await debordement(page), `${adresse} à ${width}`).toBe(0);
      }
    }
  });

  test('le bouton et les liens du panneau offrent au moins 44 px sur 44 au doigt', async ({ page }) => {
    await page.goto(ADRESSE);
    await expect(bouton(page)).toHaveAttribute('aria-expanded', 'false');
    expect(await zonesTropPetites([bouton(page)])).toEqual([]);

    await bouton(page).click();
    await expect(panneau(page)).toBeVisible();
    const liens = await panneau(page).locator('a:visible').all();

    // Sept rubriques, connexion, inscription, FR et EN
    expect(liens).toHaveLength(11);
    expect(await zonesTropPetites(liens)).toEqual([]);
  });

  for (const [mode, javaScriptEnabled] of [
    ['avec JavaScript', true],
    ['sans JavaScript', false],
  ] as const) {
    test.describe(`au clavier, ${mode}`, () => {
      test.use({ javaScriptEnabled });

      test('le menu s’ouvre, se ferme par Échap, et un de ses liens mène à son adresse', async ({ page }) => {
        await page.goto(ADRESSE);
        // « aria-expanded » n'est posé qu'après l'hydratation
        if (javaScriptEnabled) await expect(bouton(page)).toHaveAttribute('aria-expanded', 'false');
        // Le bouton suit le lien d'évitement et ceux de la barre : quelques arrêts au plus
        const atteint = () => bouton(page).evaluate((b) => b === document.activeElement);
        for (let arret = 0; arret < 8 && !(await atteint()); arret += 1) await page.keyboard.press('Tab');
        await expect(bouton(page)).toBeFocused();

        await page.keyboard.press('Enter');
        await expect(panneau(page)).toBeVisible();
        const lien = panneau(page).getByRole('navigation').getByRole('link').first();
        await page.keyboard.press('Tab');
        await expect(lien).toBeFocused();

        await page.keyboard.press('Escape');
        await expect(panneau(page)).toBeHidden();
        await expect(bouton(page)).toBeFocused();

        await page.keyboard.press('Enter');
        await expect(panneau(page)).toBeVisible();
        await page.keyboard.press('Tab');
        await expect(lien).toBeFocused();
        const adresse = (await lien.getAttribute('href'))!;
        await page.keyboard.press('Enter');

        await expect.poll(() => new URL(page.url()).pathname).toBe(adresse);
      });
    });
  }

  test.describe('sans JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('le bouton ouvre le menu et un lien mène à son adresse', async ({ page }) => {
      await page.goto(ADRESSE);
      await expect(panneau(page)).toBeHidden();

      await bouton(page).click();
      await panneau(page).getByRole('link', { name: 'Jeux' }).click();

      await expect(page).toHaveURL(/\/jeux$/);
    });
  });
});
