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
  ['fr', 'En-tête d’un jeu', 0],
  ['en', 'Game header', 1],
])('montre ses six cas en %s', async (langue, titre, mentions) => {
  const html = renderToStaticMarkup(await Demo({ params: params(langue) }));

  expect(html).toContain(`>${titre}</h1>`);
  for (const cas of ['complet', 'sans-images', 'vide', 'retire', 'long', 'non-traduit'])
    expect(html).toContain(`data-cas="${cas}"`);
  expect(html.match(/<header class="c-game-header"/g)).toHaveLength(6);
  // Le cas « vide » n'a ni règlement ni lien
  expect(html.match(/c-game-header__actions/g)).toHaveLength(5);
  expect(html.match(/class="c-lang-notice"/g)?.length ?? 0).toBe(mentions);
});

test('ses métadonnées sont non indexées et canoniques', async () => {
  expect(await generateMetadata({ params: params('fr') })).toMatchObject({
    title: 'En-tête d’un jeu',
    alternates: { canonical: 'https://fbse.bj/demo/composants/c-game-header' },
    robots: { index: false, follow: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(Demo({ params: params('de') })).rejects.toMatchObject(introuvable);
  await expect(generateMetadata({ params: params('de') })).rejects.toMatchObject(introuvable);
});
