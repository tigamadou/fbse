import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import Demo, { generateMetadata } from './page';

const params = (langue: string) => Promise.resolve({ langue });

beforeEach(() => {
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

test('ses métadonnées sont non indexées', async () => {
  expect(await generateMetadata({ params: params('fr') })).toMatchObject({
    alternates: { canonical: 'https://fbse.bj/demo/composants/c-breadcrumb' },
    robots: { index: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(Demo({ params: params('de') })).rejects.toMatchObject(introuvable);
  await expect(generateMetadata({ params: params('de') })).rejects.toMatchObject(introuvable);
});

test.each([
  ['fr', 'Fil d’Ariane', '/'],
  ['en', 'Breadcrumb', '/en'],
])('montre un fil court et un fil long en %s', async (langue, titre, accueil) => {
  const html = renderToStaticMarkup(await Demo({ params: params(langue) }));

  expect(html.match(/<nav class="c-breadcrumb"/g)).toHaveLength(2);
  expect(html).toContain(`aria-label="${titre}"`);
  expect(html).toContain(`href="${accueil}"`);
});
