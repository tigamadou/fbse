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
  ['fr', 'Départements', ['Neuf actives et trois en création', 'Trois ligues seulement']],
  ['en', 'Departments', ['Nine active and three being set up', 'Only three leagues']],
])('montre les exemples en %s', async (langue, titre, exemples) => {
  const html = renderToStaticMarkup(await Demo({ params: params(langue) }));

  expect(html).toContain(`>${titre}</h1>`);
  for (const exemple of exemples) expect(html).toContain(`>${exemple}</h2>`);
  // Neuf actives puis deux ; les autres ne sont pas noircis
  expect(html.match(/class="is-active"/g)).toHaveLength(11);
  expect(html.match(/<li /g)).toHaveLength(24);
});

test('ses métadonnées sont non indexées et canoniques', async () => {
  expect(await generateMetadata({ params: params('fr') })).toMatchObject({
    title: 'Départements',
    alternates: { canonical: 'https://fbse.bj/demo/composants/c-departements' },
    robots: { index: false, follow: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(Demo({ params: params('de') })).rejects.toMatchObject(introuvable);
  await expect(generateMetadata({ params: params('de') })).rejects.toMatchObject(introuvable);
});
