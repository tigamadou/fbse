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
  ['fr', 'Grille du calendrier', 'à partir de 1024 px'],
  ['en', 'Calendar grid', 'from 1024 px'],
])('montre les cinq cas, en %s', async (langue, titre, mention) => {
  const html = renderToStaticMarkup(await Demo({ params: params(langue) }));

  expect(html).toContain(`>${titre}</h1>`);
  expect(html).toContain(mention);
  expect(html.match(/<table /g)).toHaveLength(5);
  expect(html).toContain('href="#jour-2026-10-11"');
  expect(html).toContain('href="#etape"');
});

test('sans page de tournoi, les entrées sont du texte', async () => {
  const html = renderToStaticMarkup(await Demo({ params: params('fr') }));
  const sansLien = html.split('data-cas="sans-lien"')[1] ?? '';

  expect(sansLien).toContain('<span class="c-calendar__entree">');
  expect(sansLien).not.toContain('<a class="c-calendar__entree"');
});

test('ses métadonnées sont non indexées et canoniques', async () => {
  expect(await generateMetadata({ params: params('fr') })).toMatchObject({
    alternates: { canonical: 'https://fbse.bj/demo/composants/c-calendar' },
    robots: { index: false, follow: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(Demo({ params: params('de') })).rejects.toMatchObject(introuvable);
  await expect(generateMetadata({ params: params('de') })).rejects.toMatchObject(introuvable);
});
