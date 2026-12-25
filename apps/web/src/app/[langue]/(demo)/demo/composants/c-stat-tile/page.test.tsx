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
  ['fr', 'Chiffre clé', 'Sous la ligne de flottaison'],
  ['en', 'Key figure', 'Below the fold'],
])('montre les exemples en %s', async (langue, titre, exemple) => {
  const html = renderToStaticMarkup(await Demo({ params: params(langue) }));

  expect(html).toContain(`>${titre}</h1>`);
  expect(html).toContain(`>${exemple}</h2>`);
  // Chaque exemple est là
  expect(html.match(/class="c-stat-tile[ "]/g)).toHaveLength(11);
  const clair = html.slice(html.indexOf('data-cas="clair"'));
  expect(clair.match(/c-stat-tile--clair/g)).toHaveLength(2);
  expect(html.match(/c-demo__exemple--sombre/g)).toHaveLength(3);
});

test('ses métadonnées sont non indexées et canoniques', async () => {
  expect(await generateMetadata({ params: params('fr') })).toMatchObject({
    title: 'Chiffre clé',
    alternates: { canonical: 'https://fbse.bj/demo/composants/c-stat-tile' },
    robots: { index: false, follow: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(Demo({ params: params('de') })).rejects.toMatchObject(introuvable);
  await expect(generateMetadata({ params: params('de') })).rejects.toMatchObject(introuvable);
});
