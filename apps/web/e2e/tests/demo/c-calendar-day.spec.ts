import { expect, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';

const ADRESSE = '/demo/composants/c-calendar-day';
const panneau = (page: Page, cas = 'deux') => page.locator(`[data-cas="${cas}"] .c-calendar-day`);
const estLarge = (page: Page) => page.viewportSize()!.width >= 1024;

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-calendar-day');
});

test('sous 1024 px, le panneau n’est pas montré', async ({ page }) => {
  test.skip(estLarge(page), 'largeurs étroites');
  await page.goto(ADRESSE);

  await expect(panneau(page)).toBeHidden();
  await expect(page.getByRole('heading', { name: 'Samedi 10 octobre' })).toHaveCount(0);
});

test.describe('à partir de 1024 px', () => {
  test.beforeEach(({ page }) => {
    test.skip(!estLarge(page), 'le panneau paraît à 1024 px');
  });

  test('aucun débordement, textes longs compris', async ({ page }) => {
    for (const prefixe of ['', '/en']) {
      await page.goto(`${prefixe}${ADRESSE}`);
      const debordent = await panneau(page, 'charge').evaluate((section) =>
        [section, ...Array.from(section.querySelectorAll('li, p'))]
          .filter((e) => e.scrollWidth > e.clientWidth + 1)
          .map((e) => e.className),
      );
      expect(debordent).toEqual([]);
    }
  });

  test('toute la carte mène au tournoi', async ({ page }) => {
    await page.goto(ADRESSE);
    // Le coin bas droit d'une carte, loin de son nom
    const carte = panneau(page).locator('li').first();
    await carte.scrollIntoViewIfNeeded();
    const boite = (await carte.boundingBox())!;
    await page.mouse.click(boite.x + boite.width - 8, boite.y + boite.height - 8);

    await expect(page).toHaveURL(/#etape$/);
  });

  test('le focus est montré autour de la carte', async ({ page }) => {
    await page.goto(ADRESSE);
    const lien = panneau(page).getByRole('link').first();
    await lien.focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');

    const contour = await lien.evaluate((a) => getComputedStyle(a, '::after').outlineStyle);
    expect(contour).toBe('solid');
  });
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('les liens sont là', async ({ page }) => {
    await page.goto(ADRESSE);

    await expect(panneau(page).locator('a[href="#etape"]')).toHaveCount(1);
    await expect(panneau(page, 'vide').locator('a[href="/contact?objet=tournoi"]')).toHaveCount(1);
  });
});
