import { expect, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';

const ADRESSE = '/demo/composants/c-article-body';

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-article-body');
});

test('intertitres en Rajdhani capitales', async ({ page }) => {
  await page.goto(ADRESSE);
  const intertitre = page.getByTestId('complet').getByRole('heading', { level: 2 });

  await expect(intertitre).toHaveCSS('text-transform', 'uppercase');
  await expect(intertitre).toHaveCSS('font-family', /Rajdhani/);
});

test('la colonne ne dépasse pas 680 px', async ({ page }) => {
  await page.goto(ADRESSE);
  const colonnes = await page.locator('.c-article-body').all();

  expect(colonnes.length).toBe(2);
  for (const colonne of colonnes) {
    expect((await colonne.boundingBox())?.width).toBeLessThanOrEqual(680);
  }
});

test('le tableau large défile dans son cadre au clavier', async ({ page }, info) => {
  test.skip(info.project.name !== '375', 'Le tableau ne déborde de son cadre qu’en mobile');
  await page.goto(ADRESSE);
  const cadre = page.getByTestId('limites').locator('.c-article-body__cadre');

  expect(await cadre.evaluate((c) => c.scrollWidth > c.clientWidth)).toBe(true);
  await cadre.focus();
  await page.keyboard.press('ArrowRight');

  await expect.poll(() => cadre.evaluate((c) => c.scrollLeft)).toBeGreaterThan(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(
    0,
  );
});

test("le lien refusé n'est pas un lien", async ({ page }) => {
  await page.goto(ADRESSE);
  const limites = page.getByTestId('limites');

  await expect(limites.getByText('lien refusé')).toBeVisible();
  await expect(limites.getByRole('link', { name: 'lien refusé' })).toHaveCount(0);
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('le tableau, la citation et les liens sont là', async ({ page }) => {
    await page.goto(ADRESSE);
    const article = page.getByTestId('complet');

    await expect(article.getByRole('table')).toBeVisible();
    await expect(article.locator('blockquote')).toBeVisible();
    for (const href of ['/contact', 'https://example.com', 'mailto:contact@example.com']) {
      await expect(article.locator(`a[href="${href}"]`)).toBeVisible();
    }
  });
});
