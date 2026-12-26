import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import DemoCarte, { generateMetadata } from './page';

const params = (langue: string) => Promise.resolve({ langue });

beforeEach(() => {
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

test.each([
  ['fr', 'Carte', 'Données absentes'],
  ['en', 'Card', 'Missing data'],
])('montre les trois types de carte en %s', async (langue, titre, exemple) => {
  const html = renderToStaticMarkup(await DemoCarte({ params: params(langue) }));

  expect(html).toContain(`>${titre}</h1>`);
  expect(html).toContain(`>${exemple}</h2>`);
  for (const type of ['joueur', 'team', 'tournoi']) {
    expect(html).toContain(`c-card--${type}`);
    expect(html).toContain(`href="#${type}"`);
  }
  expect(html).toContain('<img');
  expect(html).toContain('>Rodrigue Ahouansou</p>');
  // Les six statuts, une carte sans image, une au titre long et une sans lien
  expect(html.match(/c-card--photo/g)).toHaveLength(9);
});

test('ses métadonnées sont non indexées et canoniques', async () => {
  expect(await generateMetadata({ params: params('fr') })).toMatchObject({
    title: 'Carte',
    alternates: { canonical: 'https://fbse.bj/demo/composants/c-card' },
    robots: { index: false, follow: false },
  });
});

test('montre une team à nombre de membres et au tag de cinq lettres', async () => {
  const html = renderToStaticMarkup(await DemoCarte({ params: params('fr') }));

  expect(html).toContain('data-cas="membres"');
  expect(html).toContain('>WWWWW</span>');
  expect(html).toContain('12\u00a0membres');
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(DemoCarte({ params: params('de') })).rejects.toMatchObject(introuvable);
  await expect(generateMetadata({ params: params('de') })).rejects.toMatchObject(introuvable);
});
