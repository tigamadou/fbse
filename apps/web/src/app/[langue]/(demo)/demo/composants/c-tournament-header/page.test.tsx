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

test.each([
  ['fr', 'En-tête d’un tournoi'],
  ['en', 'Tournament header'],
])('montre les cinq cas, en %s', async (langue, titre) => {
  const html = renderToStaticMarkup(await Demo({ params: params(langue) }));

  expect(html).toContain(`>${titre}</h1>`);
  expect(html.match(/<header /g)).toHaveLength(5);
  for (const cas of ['complet', 'multi', 'annule', 'sobre', 'lieuSansFiche'])
    expect(html).toContain(`data-cas="${cas}"`);
});

test('ses métadonnées sont non indexées et canoniques', async () => {
  expect(await generateMetadata({ params: params('fr') })).toMatchObject({
    alternates: { canonical: 'https://fbse.bj/demo/composants/c-tournament-header' },
    robots: { index: false, follow: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(Demo({ params: params('de') })).rejects.toMatchObject(introuvable);
  await expect(generateMetadata({ params: params('de') })).rejects.toMatchObject(introuvable);
});
