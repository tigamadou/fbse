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
  ['fr', 'Liens pour rejoindre'],
  ['en', 'Links to join'],
])('montre ses trois cas en %s', async (langue, titre) => {
  const html = renderToStaticMarkup(await Demo({ params: params(langue) }));

  expect(html).toContain(`>${titre}</h1>`);
  for (const cas of ['complet', 'long', 'sans-lien']) expect(html).toContain(`data-cas="${cas}"`);
  expect(html.match(/<a class="c-join-links__lien[ "]/g)).toHaveLength(9);
  expect(html.match(/c-join-links__controle/g)).toHaveLength(2);
  expect(html.match(/c-share-panel__declencheur/g)).toHaveLength(3);
});

test('ses métadonnées sont non indexées et canoniques', async () => {
  expect(await generateMetadata({ params: params('fr') })).toMatchObject({
    title: 'Liens pour rejoindre',
    alternates: { canonical: 'https://fbse.bj/demo/composants/c-join-links' },
    robots: { index: false, follow: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(Demo({ params: params('de') })).rejects.toMatchObject(introuvable);
  await expect(generateMetadata({ params: params('de') })).rejects.toMatchObject(introuvable);
});
