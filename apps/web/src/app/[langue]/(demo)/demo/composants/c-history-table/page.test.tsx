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
  ['fr', 'Historique des passages', 'Historique des passages'],
  ['en', 'Player history', 'Player history'],
])('montre ses six cas en %s', async (langue, titre, legende) => {
  const html = renderToStaticMarkup(await Demo({ params: params(langue) }));

  expect(html).toContain(`>${titre}</h1>`);
  for (const cas of ['team', 'joueur', 'sans-liens', 'long', 'avec-absents', 'tous-absents'])
    expect(html).toContain(`data-cas="${cas}"`);
  expect(html).toContain(`>${legende}</caption>`);
  // « tous-absents » n'a pas de tableau
  expect(html.match(/<table/g)).toHaveLength(6);
  expect(html.match(/c-history-table__absents/g)).toHaveLength(2);
});

test('ses métadonnées sont non indexées et canoniques', async () => {
  expect(await generateMetadata({ params: params('fr') })).toMatchObject({
    title: 'Historique des passages',
    alternates: { canonical: 'https://fbse.bj/demo/composants/c-history-table' },
    robots: { index: false, follow: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(Demo({ params: params('de') })).rejects.toMatchObject(introuvable);
  await expect(generateMetadata({ params: params('de') })).rejects.toMatchObject(introuvable);
});
