import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import Demo, { generateMetadata } from './page';

const proprietes = (langue: string, recherche: Record<string, string> = {}) => ({
  params: Promise.resolve({ langue }),
  searchParams: Promise.resolve(recherche),
});

beforeEach(() => {
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

/** Le titre du tour montré par un exemple. */
const tourDe = (html: string, cas: string) =>
  new RegExp(`data-cas="${cas}".*?<h2[^>]*>([^<]*)</h2>`, 's').exec(html)?.[1];

test.each([
  ['fr', 'Bracket tour par tour', 'Quarts de finale'],
  ['en', 'Round-by-round bracket', 'Quarter-finals'],
])('montre les cas, en %s', async (langue, titre, quarts) => {
  const html = renderToStaticMarkup(await Demo(proprietes(langue)));

  expect(html).toContain(`>${titre}</h1>`);
  for (const cas of ['double', 'grandeFinale', 'championnat', 'poules', 'grand', 'vide'])
    expect(html).toContain(`data-cas="${cas}"`);
  expect(tourDe(html, 'double')).toBe(quarts);
});

test('le premier exemple suit les liens du composant', async () => {
  const html = renderToStaticMarkup(await Demo(proprietes('fr', { tableau: 'perdants', tour: '2' })));

  expect(tourDe(html, 'double')).toBe('Perdants, tour 2');
});

test('des paramètres inconnus gardent le premier tableau et le premier tour', async () => {
  const html = renderToStaticMarkup(await Demo(proprietes('fr', { tableau: 'x', tour: 'y' })));

  expect(tourDe(html, 'double')).toBe('Huitièmes de finale');
});

test('ses métadonnées sont non indexées et canoniques', async () => {
  expect(await generateMetadata(proprietes('fr'))).toMatchObject({
    alternates: { canonical: 'https://fbse.bj/demo/composants/c-bracket-rounds' },
    robots: { index: false, follow: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(Demo(proprietes('de'))).rejects.toMatchObject(introuvable);
  await expect(generateMetadata(proprietes('de'))).rejects.toMatchObject(introuvable);
});
