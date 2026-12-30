import { expect, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';

const ADRESSE = '/demo/composants/c-calendar';
const grille = (page: Page, cas = 'octobre') => page.locator(`[data-cas="${cas}"] .c-calendar`);
const jour = (page: Page, date: string, cas = 'octobre') =>
  grille(page, cas).locator('td', { has: page.locator(`time[datetime="${date}"]`) });
const estLarge = (page: Page) => page.viewportSize()!.width >= 1024;

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-calendar');
});

test('sous 1024 px, aucune grille n’est montrée ni exposée', async ({ page }) => {
  test.skip(estLarge(page), 'largeurs étroites');
  await page.goto(ADRESSE);

  await expect(grille(page)).toBeHidden();
  await expect(page.getByRole('table')).toHaveCount(0);
});

test.describe('à partir de 1024 px', () => {
  test.beforeEach(({ page }) => {
    test.skip(!estLarge(page), 'la grille paraît à 1024 px');
  });

  test('sept colonnes égales, sans débordement, noms longs compris', async ({ page }) => {
    for (const prefixe of ['', '/en']) {
      await page.goto(`${prefixe}${ADRESSE}`);
      for (const cas of ['octobre', 'decembre', 'longs']) {
        const largeurs = await grille(page, cas)
          .locator('th')
          .evaluateAll((colonnes) => colonnes.map((c) => c.getBoundingClientRect().width));
        expect(largeurs).toHaveLength(7);
        expect(Math.max(...largeurs) - Math.min(...largeurs)).toBeLessThanOrEqual(1);

        const debordent = await grille(page, cas)
          .locator('td')
          .evaluateAll((cases) => cases.filter((c) => c.scrollWidth > c.clientWidth + 1).map((c) => c.textContent));
        expect(debordent).toEqual([]);
      }
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth),
      ).toBe(0);
    }
  });

  test('au clavier : un jour, ses tournois, puis le jour suivant', async ({ page }) => {
    await page.goto(ADRESSE);
    await jour(page, '2026-10-10').locator('.c-calendar__numero').focus();

    for (const attendu of ['#etape', '#scrims', '#jour-2026-10-11']) {
      await page.keyboard.press('Tab');
      const actif = page.locator(':focus');
      await expect(actif).toHaveAttribute('href', attendu);
      await expect(actif).toHaveCSS('outline-style', 'solid');
      await expect(actif).toHaveCSS('outline-width', '2px');
    }

    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#jour-2026-10-11$/);
  });

  test('au focus, le contour du jour d’aujourd’hui et sa pastille ne se recouvrent pas', async ({ page }) => {
    for (const prefixe of ['', '/en']) {
      await page.goto(`${prefixe}${ADRESSE}`);
      const aujourdhui = jour(page, '2026-10-06');
      // Atteint au clavier, pour que le contour soit montré
      await jour(page, '2026-10-05').locator('.c-calendar__numero').focus();
      await page.keyboard.press('Tab');
      await expect(aujourdhui.locator('.c-calendar__numero')).toBeFocused();

      // Bord droit du contour, qu'il soit porté par le lien ou par le numéro
      const ecart = await aujourdhui.evaluate((c) => {
        const contours = Array.from(c.querySelectorAll('.c-calendar__numero, .c-calendar__numero time')).filter(
          (e) => getComputedStyle(e).outlineStyle === 'solid',
        );
        const droites = contours.map((e) => {
          const { outlineOffset, outlineWidth } = getComputedStyle(e);
          return e.getBoundingClientRect().right + parseFloat(outlineOffset) + parseFloat(outlineWidth);
        });
        const pastille = c.querySelector('.c-calendar__aujourdhui')!.getBoundingClientRect();
        return { contours: contours.length, libre: pastille.left - Math.max(...droites) };
      });
      expect(ecart.contours).toBe(1);
      expect(ecart.libre).toBeGreaterThanOrEqual(0);
    }
  });

  test('le jour choisi garde sa bordure en couleurs forcées', async ({ page }) => {
    await page.emulateMedia({ forcedColors: 'active' });
    await page.goto(ADRESSE);

    const bordure = await jour(page, '2026-10-10').evaluate((c) => {
      const style = getComputedStyle(c, '::after');
      return [style.borderTopStyle, style.borderTopWidth];
    });
    expect(bordure).toEqual(['solid', '2px']);
  });

  test('le nom d’un lien de jour dit la date, le nombre et le jour affiché', async ({ page }) => {
    await page.goto(ADRESSE);

    await expect(jour(page, '2026-10-10').locator('.c-calendar__numero')).toHaveAccessibleName(
      '10 octobre, 2 tournois, jour affiché',
    );
    await expect(jour(page, '2026-10-06')).toHaveAttribute('aria-current', 'date');
  });

  test('la zone d’un numéro de jour atteint 44 px', async ({ page }) => {
    await page.goto(ADRESSE);

    const boite = (await jour(page, '2026-10-12').locator('.c-calendar__numero').boundingBox())!;
    expect(boite.width).toBeGreaterThanOrEqual(44);
    expect(boite.height).toBeGreaterThanOrEqual(44);
  });

  test('les entrées et le « + n » d’une case gardent 24 px de haut', async ({ page }) => {
    await page.goto(ADRESSE);

    for (const classe of ['.c-calendar__entree', '.c-calendar__plus']) {
      const hauteurs = await grille(page, 'charge')
        .locator(classe)
        .evaluateAll((elements) => elements.map((e) => e.getBoundingClientRect().height));
      expect(hauteurs.length, classe).toBeGreaterThan(0);
      expect(Math.min(...hauteurs), classe).toBeGreaterThanOrEqual(24);
    }
  });
});
