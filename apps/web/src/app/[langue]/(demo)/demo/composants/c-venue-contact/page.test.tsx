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
  ['fr', 'Responsable d’un lieu'],
  ['en', 'Venue contact'],
])('montre trois cas fictifs, en %s', async (langue, titre) => {
  const html = renderToStaticMarkup(await Demo({ params: params(langue) }));

  expect(html).toContain(`>${titre}</h1>`);
  expect(html.match(/<address /g)).toHaveLength(3);
  expect(html.match(/href="tel:\+2290100000000"/g)).toHaveLength(2);
  // Aucune adresse hors du domaine réservé aux exemples
  const courriels = [...html.matchAll(/href="mailto:([^"]+)"/g)].map(([, adresse]) => adresse!);
  expect(courriels).toHaveLength(2);
  for (const courriel of courriels) expect(courriel).toMatch(/\.example$/);
});

test('ses métadonnées sont non indexées et canoniques', async () => {
  expect(await generateMetadata({ params: params('fr') })).toMatchObject({
    alternates: { canonical: 'https://fbse.bj/demo/composants/c-venue-contact' },
    robots: { index: false, follow: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(Demo({ params: params('de') })).rejects.toMatchObject(introuvable);
  await expect(generateMetadata({ params: params('de') })).rejects.toMatchObject(introuvable);
});
