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
  ['fr', 'Carte de communauté', 'Grille de quatre'],
  ['en', 'Community card', 'Grid of four'],
])('montre les exemples en %s', async (langue, titre, exemple) => {
  const html = renderToStaticMarkup(await Demo({ params: params(langue) }));

  expect(html).toContain(`>${titre}</h1>`);
  expect(html).toContain(`>${exemple}</h2>`);
  // Chaque exemple est là
  expect(html.match(/class="c-community-card[ "]/g)).toHaveLength(14);
  // Zéro membre : ni « 0 » écrit, ni ligne d’effectif ; sans plateforme non plus, aucun pied
  expect(html.match(/class="c-community-card__membres"/g)).toHaveLength(12);
  expect(html.match(/class="c-community-card__pied"/g)).toHaveLength(13);
  expect(html).toContain('>MMMMMM</span>');
});

test('ses métadonnées sont non indexées et canoniques', async () => {
  expect(await generateMetadata({ params: params('fr') })).toMatchObject({
    title: 'Carte de communauté',
    alternates: { canonical: 'https://fbse.bj/demo/composants/c-community-card' },
    robots: { index: false, follow: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(Demo({ params: params('de') })).rejects.toMatchObject(introuvable);
  await expect(generateMetadata({ params: params('de') })).rejects.toMatchObject(introuvable);
});
