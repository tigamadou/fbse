import { expect, type Page, test } from '@playwright/test';
import { verifierAccessibilite } from '../outils/accessibilite';
import { attendreHydratation } from '../outils/hydratation';

const CAS = [
  { adresse: '/inconnu', langue: 'fr', titre: 'Page introuvable', h1: 'Cette page n’existe pas ou a été déplacée' },
  { adresse: '/en/inconnu', langue: 'en', titre: 'Page not found', h1: 'This page does not exist or has been moved' },
  { adresse: '/a/b/c', langue: 'fr', titre: 'Page introuvable', h1: 'Cette page n’existe pas ou a été déplacée' },
  // Lien court inconnu : l'API répond 404 et le proxy passe la requête au site
  { adresse: '/d/zzzz', langue: 'fr', titre: 'Page introuvable', h1: 'Cette page n’existe pas ou a été déplacée' },
  { adresse: '/en/d/zzzz', langue: 'en', titre: 'Page not found', h1: 'This page does not exist or has been moved' },
  {
    adresse: '/adresse-sans-page',
    langue: 'fr',
    titre: 'Page introuvable',
    h1: 'Cette page n’existe pas ou a été déplacée',
  },
  {
    adresse: '/en/actualites/article-qui-n-existe-pas',
    langue: 'en',
    titre: 'Page not found',
    h1: 'This page does not exist or has been moved',
  },
  { adresse: '/inconnu.png', langue: 'fr', titre: 'Page introuvable', h1: 'Cette page n’existe pas ou a été déplacée' },
  {
    adresse: '/en/inconnu.png',
    langue: 'en',
    titre: 'Page not found',
    h1: 'This page does not exist or has been moved',
  },
];

const raccourcisDe = (page: Page) => page.getByRole('main').getByRole('navigation').getByRole('link');

for (const { adresse, langue, titre, h1 } of CAS) {
  test(`404 sur ${adresse}, habillée`, async ({ page, request }, info) => {
    const reponse = await page.goto(adresse);

    expect(reponse?.status()).toBe(404);
    await expect(page.locator('html')).toHaveAttribute('lang', langue);
    await expect(page.getByRole('heading', { level: 1, name: h1 })).toBeVisible();
    await expect(page).toHaveTitle(`${titre} — FBSE`);
    await expect(page.getByRole('banner')).toBeVisible();
    await expect(page.getByRole('contentinfo')).toBeVisible();
    await expect(page.getByRole('banner').locator('.c-site-header__sigle')).toHaveAttribute(
      'href',
      langue === 'en' ? '/en' : '/',
    );
    const raccourcis = raccourcisDe(page);
    await expect(raccourcis).toHaveCount(4);
    await expect(raccourcis.first()).toHaveAttribute('href', `${langue === 'en' ? '/en' : ''}/joueurs`);
    await expect(raccourcis.nth(1)).toHaveAttribute('href', `${langue === 'en' ? '/en' : ''}/communautes`);
    await expect(page.getByRole('main').locator('a[href$="/selections"]')).toHaveCount(0);
    for (const lien of await raccourcis.all()) {
      const href = (await lien.getAttribute('href'))!;
      expect(href.startsWith('/en/'), href).toBe(langue === 'en');
      expect((await request.get(href, { maxRedirects: 0 })).status(), href).toBe(200);
    }
    await expect(page.getByRole('main').getByRole('textbox')).toHaveCount(0);
    await expect(page.getByRole('main').getByRole('searchbox')).toHaveCount(0);
    await verifierAccessibilite(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(
      0,
    );
    await page.screenshot({
      path: `resultats/captures/404${adresse.replaceAll('/', '-')}-${info.project.name}.png`,
      fullPage: true,
      style: 'nextjs-portal { display: none }',
    });
  });
}

// Sans document propre, l'adresse à extension finissait en 404 anglaise de Next une fois la page reprise par React
for (const { adresse, langue, h1 } of [
  { adresse: '/inconnu.png', langue: 'fr', h1: 'Cette page n’existe pas ou a été déplacée' },
  { adresse: '/en/inconnu.png', langue: 'en', h1: 'This page does not exist or has been moved' },
]) {
  test(`${adresse} reste la 404 du site après hydratation`, async ({ page }) => {
    await page.goto(adresse);
    await attendreHydratation(raccourcisDe(page).first());

    await expect(page.locator('html')).toHaveAttribute('lang', langue);
    await expect(page.getByRole('heading', { level: 1, name: h1 })).toBeVisible();
    await expect(page.getByRole('banner')).toBeVisible();
    const pied = page.getByRole('contentinfo');
    await expect(pied.getByRole('link', { name: 'FR – Français' })).toHaveAttribute('href', '/inconnu.png');
    await expect(pied.getByRole('link', { name: 'EN – English' })).toHaveAttribute('href', '/en/inconnu.png');
  });
}

test('les raccourcis s’atteignent et s’ouvrent au clavier', async ({ page }) => {
  await page.goto('/inconnu');
  const raccourcis = raccourcisDe(page);
  await attendreHydratation(raccourcis.first());

  await page.keyboard.press('Tab'); // lien d'évitement
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  await expect(raccourcis.first()).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(raccourcis.nth(1)).toBeFocused();

  const href = (await raccourcis.nth(1).getAttribute('href'))!;
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(href);
});

test('FR / EN d’une 404 garde l’adresse et les paramètres', async ({ page }) => {
  await page.goto('/inconnu?a=1');
  const [reponse] = await Promise.all([
    page.waitForResponse((r) => r.url().endsWith('/en/inconnu?a=1')),
    page.getByRole('contentinfo').getByRole('link', { name: 'EN – English' }).click(),
  ]);

  expect(reponse.status()).toBe(404);
  await expect(
    page.getByRole('heading', { level: 1, name: 'This page does not exist or has been moved' }),
  ).toBeVisible();
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  for (const { adresse, langue, h1 } of [
    { adresse: '/inconnu', langue: 'fr', titre: 'Page introuvable', h1: 'Cette page n’existe pas ou a été déplacée' },
    { adresse: '/en/inconnu', langue: 'en', titre: 'Page not found', h1: 'This page does not exist or has been moved' },
    { adresse: '/d/zzzz', langue: 'fr', titre: 'Page introuvable', h1: 'Cette page n’existe pas ou a été déplacée' },
    // Fiches absentes, extension comprise : le proxy lit l'état avant le rendu
    {
      adresse: '/actualites/inconnu',
      langue: 'fr',
      titre: 'Page introuvable',
      h1: 'Cette page n’existe pas ou a été déplacée',
    },
    {
      adresse: '/actualites/inconnu.png',
      langue: 'fr',
      titre: 'Page introuvable',
      h1: 'Cette page n’existe pas ou a été déplacée',
    },
    {
      adresse: '/en/actualites/article-qui-n-existe-pas',
      langue: 'en',
      titre: 'Page not found',
      h1: 'This page does not exist or has been moved',
    },
    { adresse: '/en/d/zzzz', langue: 'en', titre: 'Page not found', h1: 'This page does not exist or has been moved' },
    { adresse: '/inconnu.png', langue: 'fr', h1: 'Cette page n’existe pas ou a été déplacée' },
    { adresse: '/en/inconnu.png', langue: 'en', h1: 'This page does not exist or has been moved' },
  ]) {
    test(`la 404 de ${adresse} est lisible et habillée`, async ({ page }) => {
      const reponse = await page.goto(adresse);

      expect(reponse?.status()).toBe(404);
      await expect(page.locator('html')).toHaveAttribute('lang', langue);
      await expect(page.getByRole('heading', { level: 1, name: h1 })).toBeVisible();
      await expect(page.getByRole('banner')).toBeVisible();
      await expect(page.getByRole('contentinfo')).toBeVisible();
      const raccourcis = raccourcisDe(page);
      await expect(raccourcis).toHaveCount(4);
      for (const lien of await raccourcis.all()) await expect(lien).toBeVisible();
      const premier = (await raccourcis.first().getAttribute('href'))!;
      const [suite] = await Promise.all([
        page.waitForResponse((r) => new URL(r.url()).pathname === premier),
        raccourcis.first().click(),
      ]);
      expect(suite.status()).toBe(200);
    });
  }

  test('FR / EN d’une 404 garde l’adresse et les paramètres', async ({ page }) => {
    await page.goto('/inconnu?a=1');

    await page.getByRole('contentinfo').getByRole('link', { name: 'EN – English' }).click();

    await expect(page).toHaveURL(/\/en\/inconnu\?a=1$/);
    await expect(
      page.getByRole('heading', { level: 1, name: 'This page does not exist or has been moved' }),
    ).toBeVisible();
  });
});
