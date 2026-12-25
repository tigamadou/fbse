import { expect, test } from '@playwright/test';

test('/fr/?a=1 aboutit à /?a=1', async ({ page }) => {
  await page.goto('/fr/?a=1');

  const { pathname, search } = new URL(page.url());
  expect(pathname + search).toBe('/?a=1');
});

test('/fr redirige définitivement, sur le même hôte', async ({ request, baseURL }) => {
  const reponse = await request.get('/fr/contact?a=1&b=2', { maxRedirects: 0 });

  expect(reponse.status()).toBe(308);
  const cible = new URL(reponse.headers()['location'] ?? '', reponse.url());
  expect(cible.host).toBe(new URL(baseURL ?? '').host);
  expect(cible.pathname + cible.search).toBe('/contact?a=1&b=2');
});

for (const [adresse, langue] of [
  ['/', 'fr'],
  ['/en', 'en'],
] as const) {
  test(`${adresse} est en « ${langue} », avec canonique et hreflang`, async ({ page }) => {
    await page.goto(adresse);

    await expect(page.locator('html')).toHaveAttribute('lang', langue);
    const chemin = async (selecteur: string) =>
      new URL((await page.locator(selecteur).getAttribute('href')) ?? '').pathname;
    expect(await chemin('link[rel="canonical"]')).toBe(adresse);
    expect(await chemin('link[rel="alternate"][hreflang="fr"]')).toBe('/');
    expect(await chemin('link[rel="alternate"][hreflang="en"]')).toBe('/en');
    expect(await chemin('link[rel="alternate"][hreflang="x-default"]')).toBe('/');
  });
}

test('les pages de la fédération ont canonique et hreflang', async ({ page }) => {
  const chemin = async (selecteur: string) =>
    new URL((await page.locator(selecteur).getAttribute('href')) ?? '').pathname;

  for (const francais of [
    '/federation',
    '/federation/bureau',
    '/federation/textes',
    '/selections',
    '/selections/tekken-8-open',
    '/partenaires',
    '/contact',
  ]) {
    for (const [adresse, langue] of [
      [francais, 'fr'],
      [`/en${francais}`, 'en'],
    ] as const) {
      await page.goto(adresse);

      await expect(page.locator('html'), adresse).toHaveAttribute('lang', langue);
      expect(await chemin('link[rel="canonical"]'), adresse).toBe(adresse);
      expect(await chemin('link[rel="alternate"][hreflang="fr"]'), adresse).toBe(francais);
      expect(await chemin('link[rel="alternate"][hreflang="en"]'), adresse).toBe(`/en${francais}`);
      expect(await chemin('link[rel="alternate"][hreflang="x-default"]'), adresse).toBe(francais);
    }
  }
});

test('un fichier inconnu répond la 404 du site, en français, dès le serveur', async ({ request }) => {
  const reponse = await request.get('/inconnu.png');
  const corps = await reponse.text();

  expect(reponse.status()).toBe(404);
  expect(reponse.headers()['content-type']).toContain('text/html');
  expect(corps).toContain('<html lang="fr"');
  expect(corps).toContain('Cette page n’existe pas ou a été déplacée');
});

test('les fichiers existants répondent toujours', async ({ request }) => {
  for (const adresse of [
    '/icon.svg',
    '/contact/qr.svg',
    '/qr/d/otk3.svg',
    '/fonts/Geist-Regular.woff2',
    '/accueil/presentation-480.webp',
    '/partage/defaut.jpg',
    '/demo/photo-1-480.svg',
  ]) {
    const reponse = await request.get(adresse, { maxRedirects: 0 });

    expect(reponse.status(), adresse).toBe(200);
    expect(reponse.headers()['content-type'], adresse).not.toContain('text/html');
  }
});

test('le titre principal et les sections sont traduits', async ({ page }) => {
  for (const [adresse, titre, section] of [
    ['/', 'Fédération Béninoise des Sports Électroniques', 'Actualités'],
    ['/en', 'Benin Esports Federation', 'News'],
  ] as const) {
    await page.goto(adresse);

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(titre);
    await expect(page.getByRole('heading', { level: 2, name: section, exact: true })).toBeVisible();
  }
});
