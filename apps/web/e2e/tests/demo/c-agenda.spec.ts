import { expect, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';
import { zonesTropPetites } from '../../outils/zone-tactile';

const ADRESSE = '/demo/composants/c-agenda';
const exemple = (page: Page, cas = 'ensemble') => page.locator(`[data-cas="${cas}"]`);
const estLarge = (page: Page) => page.viewportSize()!.width >= 1024;

/** Un tournoi est lu par la grille et son panneau, ou par l'agenda : jamais par les deux. */
async function verifierUneSeuleLecture(page: Page) {
  const agenda = exemple(page).locator('.c-agenda');

  if (estLarge(page)) {
    await expect(exemple(page).getByRole('table')).toBeVisible();
    await expect(agenda).toBeHidden();
    await expect(exemple(page).getByRole('heading', { name: /tournoi/ })).toHaveCount(0);
  } else {
    await expect(exemple(page).getByRole('table')).toHaveCount(0);
    await expect(agenda).toBeVisible();
    await expect(exemple(page).getByRole('heading', { name: /^Samedi 10 octobre$/ })).toHaveCount(0);
  }
}

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-agenda');
});

test('jamais la grille et l’agenda ensemble', async ({ page }) => {
  await page.goto(ADRESSE);

  await verifierUneSeuleLecture(page);
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('mêmes résultats', async ({ page }) => {
    await page.goto(ADRESSE);

    await verifierUneSeuleLecture(page);
    await expect(exemple(page).locator('a[href="#etape"]')).not.toHaveCount(0);
  });
});

test.describe('sous 1024 px', () => {
  test.beforeEach(({ page }) => {
    test.skip(estLarge(page), 'l’agenda paraît sous 1024 px');
  });

  test('l’intitulé du jour reste en haut pendant le défilement', async ({ page }) => {
    await page.goto(ADRESSE);
    // Le 16 octobre ne porte qu'un tournoi sur trois jours : le milieu de son groupe suffit
    const groupe = exemple(page, 'octobre').locator('.c-agenda > li').first();
    await groupe.evaluate((li) => window.scrollBy(0, li.getBoundingClientRect().top + li.clientHeight / 2 - 18));

    expect((await groupe.locator('h2').boundingBox())!.y).toBeCloseTo(0, 0);
  });

  test('le lien atteint en remontant n’est pas sous l’intitulé', async ({ page }) => {
    await page.goto(ADRESSE);
    const liens = exemple(page, 'decembre').locator('.c-agenda a');
    await liens.last().focus();

    for (let pas = (await liens.count()) - 1; pas > 0; pas -= 1) {
      await page.keyboard.press('Shift+Tab');
      const recouvert = await page.locator(':focus').evaluate((lien) => {
        const titre = lien.closest('ul')!.previousElementSibling!;
        return titre.getBoundingClientRect().bottom - lien.getBoundingClientRect().top;
      });
      expect(recouvert).toBeLessThanOrEqual(1);
    }
  });

  test('chaque ligne offre 44 px au doigt, sans débordement', async ({ page }) => {
    await page.goto(ADRESSE);

    expect(await zonesTropPetites(await exemple(page, 'octobre').locator('.c-agenda a').all())).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(
      0,
    );
  });

  test('un nom et un lieu longs ne font déborder ni la page ni les lignes', async ({ page }) => {
    const nomLong = 'Championnat national '.repeat(4).slice(0, 80);
    for (const prefixe of ['', '/en']) {
      await page.goto(`${prefixe}${ADRESSE}`);
      const agenda = exemple(page, 'octobre').locator('.c-agenda');
      const lignes = agenda.locator('.c-agenda__ligne');
      const situees = lignes.filter({ has: page.locator('.c-agenda__lieu') });
      const injections = [
        [situees.nth(0).locator('.c-agenda__nom'), nomLong],
        [situees.nth(1).locator('.c-agenda__nom'), 'MotSansEspace'.repeat(8)],
        [situees.nth(1).locator('.c-agenda__lieu'), 'LieuSansEspace'.repeat(8)],
      ] as const;
      for (const [cible, texte] of injections) {
        await cible.evaluate((element, valeur) => {
          element.textContent = valeur;
        }, texte);
      }

      const debordent = await lignes.evaluateAll((elements) =>
        elements.filter((e) => e.scrollWidth > e.clientWidth).map((e) => e.textContent),
      );
      expect(debordent).toEqual([]);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth),
      ).toBe(0);
    }
  });
});

test('les numéros de jour offrent 44 px au doigt', async ({ page }) => {
  test.skip(!estLarge(page), 'la grille paraît à 1024 px');
  await page.goto(ADRESSE);

  const numeros = await exemple(page).locator('a.c-calendar__numero').all();
  expect(await zonesTropPetites(numeros)).toEqual([]);
});
