import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import Demo, { generateMetadata } from './page';

const proprietes = (langue: string) => ({
  params: Promise.resolve({ langue }),
  searchParams: Promise.resolve({ jeu: 'tekken-8', page: '3' }),
});

beforeEach(() => {
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

test.each([
  ['fr', 'État d’erreur', 'Réessayer'],
  ['en', 'Error state', 'Try again'],
])('montre tous les états en %s', async (langue, titre, extrait) => {
  const html = renderToStaticMarkup(await Demo(proprietes(langue)));

  expect(html).toContain(`>${titre}</h1>`);
  expect(html).toContain(extrait);
  expect(html).toContain('c-error-state__signe');
  expect(html).toContain(
    `href="${langue === 'en' ? '/en' : ''}/demo/composants/c-error-state?jeu=tekken-8&amp;page=3"`,
  );
});

test('ses métadonnées sont non indexées', async () => {
  expect(await generateMetadata(proprietes('fr'))).toMatchObject({
    alternates: { canonical: 'https://fbse.bj/demo/composants/c-error-state' },
    robots: { index: false, follow: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(Demo(proprietes('de'))).rejects.toMatchObject(introuvable);
  await expect(generateMetadata(proprietes('de'))).rejects.toMatchObject(introuvable);
});
