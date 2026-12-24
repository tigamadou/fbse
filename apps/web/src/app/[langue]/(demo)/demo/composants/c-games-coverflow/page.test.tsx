import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import DemoCoverflow, { generateMetadata } from './page';

const params = (langue: string) => Promise.resolve({ langue });

beforeEach(() => {
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

test.each([
  ['fr', 'Jeux en perspective', 'Six jeux avec images', 'Les jeux officiels', '/demo/composants'],
  ['en', 'Games in perspective', 'Six games with images', 'The official games', '/en/demo/composants'],
])('rend les cinq exemples en %s', async (langue, titre, exemple, section, adresse) => {
  const html = renderToStaticMarkup(await DemoCoverflow({ params: params(langue) }));

  expect(html).toContain(`>${titre}</h1>`);
  expect(html).toContain(`>${exemple}</h2>`);
  expect(html.match(/<section class="l-section c-games-coverflow /g)).toHaveLength(5);
  expect(html.match(new RegExp(`>${section}</h2>`, 'g'))).toHaveLength(5);
  expect(html.match(/is-cote/g)).toHaveLength(2);
  // Seul le premier jeu du premier exemple a une page
  expect(html.match(new RegExp(`class="c-games-coverflow__lien" href="${adresse}"`, 'g'))).toHaveLength(1);
  expect(html.match(/c-games-coverflow__lien/g)).toHaveLength(1);
});

test('ses métadonnées sont non indexées et canoniques', async () => {
  expect(await generateMetadata({ params: params('fr') })).toMatchObject({
    title: 'Jeux en perspective',
    alternates: { canonical: 'https://fbse.bj/demo/composants/c-games-coverflow' },
    robots: { index: false, follow: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(DemoCoverflow({ params: params('de') })).rejects.toMatchObject(introuvable);
  await expect(generateMetadata({ params: params('de') })).rejects.toMatchObject(introuvable);
});
