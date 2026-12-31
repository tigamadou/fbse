import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import Demo, { generateMetadata } from './page';

const proprietes = (langue: string) => ({ params: Promise.resolve({ langue }) });

beforeEach(() => {
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

test.each([
  ['fr', 'Fil des résultats', 'Joueur non affiché'],
  ['en', 'Results feed', 'Player not shown'],
])('montre le fil en %s', async (langue, titre, masque) => {
  const html = renderToStaticMarkup(await Demo(proprietes(langue)));

  expect(html).toContain(`>${titre}</h1>`);
  expect(html.match(/<div class="c-result-feed"/g)).toHaveLength(2);
  expect(html.match(/<section class="c-result-feed__jour"/g)).toHaveLength(5);
  expect(html.match(/c-result-feed__total/g)).toHaveLength(3);
  expect(html.match(/<a class="c-result-feed__lien"/g)).toHaveLength(6);
  expect(html.split(`>${masque}</span>`)).toHaveLength(6);
  expect(html).toContain('href="#open-national"');
});

test('ses métadonnées sont non indexées', async () => {
  expect(await generateMetadata(proprietes('fr'))).toMatchObject({
    alternates: { canonical: 'https://fbse.bj/demo/composants/c-result-feed' },
    robots: { index: false, follow: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(Demo(proprietes('de'))).rejects.toMatchObject(introuvable);
  await expect(generateMetadata(proprietes('de'))).rejects.toMatchObject(introuvable);
});
