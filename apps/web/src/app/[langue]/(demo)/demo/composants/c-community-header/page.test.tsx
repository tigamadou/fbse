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
  ['fr', 'En-tête d’une communauté'],
  ['en', 'Community header'],
])('montre ses quatre cas en %s', async (langue, titre) => {
  const html = renderToStaticMarkup(await Demo({ params: params(langue) }));

  expect(html).toContain(`>${titre}</h1>`);
  for (const cas of ['complet', 'image', 'minimal', 'long']) expect(html).toContain(`data-cas="${cas}"`);
  expect(html.match(/<header class="c-community-header"/g)).toHaveLength(4);
  expect(html.match(/c-community-header__rejoindre/g)).toHaveLength(3);
  expect(html.match(/<dl /g)).toHaveLength(3);
  expect(html.match(/<img class="c-photo"/g)).toHaveLength(1);
});

test('ses métadonnées sont non indexées et canoniques', async () => {
  expect(await generateMetadata({ params: params('fr') })).toMatchObject({
    title: 'En-tête d’une communauté',
    alternates: { canonical: 'https://fbse.bj/demo/composants/c-community-header' },
    robots: { index: false, follow: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(Demo({ params: params('de') })).rejects.toMatchObject(introuvable);
  await expect(generateMetadata({ params: params('de') })).rejects.toMatchObject(introuvable);
});
