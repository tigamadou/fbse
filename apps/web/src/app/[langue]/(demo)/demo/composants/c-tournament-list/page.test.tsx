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
  ['fr', 'Liste de tournois', 'Open de démonstration 1'],
  ['en', 'Tournament list', 'Demo open 1'],
])('montre ses quatre cas en %s', async (langue, titre, tournoi) => {
  const html = renderToStaticMarkup(await Demo({ params: params(langue) }));

  expect(html).toContain(`>${titre}</h1>`);
  for (const cas of ['a-venir', 'passes', 'long', 'lieu-long']) expect(html).toContain(`data-cas="${cas}"`);
  expect(html.match(/<ul role="list"/g)).toHaveLength(4);
  expect(html.match(/<a class="c-tournament-list__ligne"/g)).toHaveLength(3);
  expect(html).toContain(tournoi);
  expect(html).not.toContain('lang=');
});

test('ses métadonnées sont non indexées et canoniques', async () => {
  expect(await generateMetadata({ params: params('fr') })).toMatchObject({
    title: 'Liste de tournois',
    alternates: { canonical: 'https://fbse.bj/demo/composants/c-tournament-list' },
    robots: { index: false, follow: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(Demo({ params: params('de') })).rejects.toMatchObject(introuvable);
  await expect(generateMetadata({ params: params('de') })).rejects.toMatchObject(introuvable);
});
