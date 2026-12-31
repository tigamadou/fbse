import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import DemoManches, { generateMetadata } from './page';

const params = (langue: string) => Promise.resolve({ langue });

beforeEach(() => {
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

test.each([
  ['fr', 'Manche par manche', 'Cinq manches', 'Joueur non affiché', 'En cours'],
  ['en', 'Game by game', 'Five games', 'Player not shown', 'In progress'],
])('montre les tableaux de manches en %s', async (langue, titre, exemple, masque, enCours) => {
  const html = renderToStaticMarkup(await DemoManches({ params: params(langue) }));

  expect(html).toContain(`>${titre}</h1>`);
  expect(html).toContain(`>${exemple}</h2>`);
  expect(html).toContain(`>${masque}</td>`);
  expect(html).toContain(`>${enCours}</td>`);
  expect(html.match(/<table /g)).toHaveLength(6);
});

test('ses métadonnées sont non indexées et canoniques', async () => {
  expect(await generateMetadata({ params: params('fr') })).toMatchObject({
    title: 'Manche par manche',
    alternates: { canonical: 'https://fbse.bj/demo/composants/c-game-scores' },
    robots: { index: false, follow: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(DemoManches({ params: params('de') })).rejects.toMatchObject(introuvable);
  await expect(generateMetadata({ params: params('de') })).rejects.toMatchObject(introuvable);
});
