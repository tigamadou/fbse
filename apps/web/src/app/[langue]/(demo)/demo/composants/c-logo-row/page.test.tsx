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
  ['fr', 'Rangée de logos', 'Douze logos'],
  ['en', 'Logo row', 'Twelve logos'],
])('montre les exemples en %s', async (langue, titre, exemple) => {
  const html = renderToStaticMarkup(await Demo({ params: params(langue) }));

  expect(html).toContain(`>${titre}</h1>`);
  expect(html).toContain(`>${exemple}</h2>`);
  // Chaque exemple est là
  expect(html.match(/class="c-logo-row[ "]/g)).toHaveLength(5);
});

test('ses métadonnées sont non indexées et canoniques', async () => {
  expect(await generateMetadata({ params: params('fr') })).toMatchObject({
    title: 'Rangée de logos',
    alternates: { canonical: 'https://fbse.bj/demo/composants/c-logo-row' },
    robots: { index: false, follow: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(Demo({ params: params('de') })).rejects.toMatchObject(introuvable);
  await expect(generateMetadata({ params: params('de') })).rejects.toMatchObject(introuvable);
});
