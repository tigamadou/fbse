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
  ['fr', 'Caractéristiques d’un lieu', 5],
  ['en', 'Venue features', 10],
])('montre les quatre cas, en %s', async (langue, titre, enFrancais) => {
  const html = renderToStaticMarkup(await Demo({ params: params(langue) }));

  expect(html).toContain(`>${titre}</h1>`);
  expect(html.match(/<dl /g)).toHaveLength(4);
  // Fiche complète et textes longs en français, plus la fiche non traduite en anglais
  expect((html.match(/ lang="fr"/g) ?? []).length).toBeGreaterThanOrEqual(langue === 'en' ? enFrancais : 0);
});

test('ses métadonnées sont non indexées et canoniques', async () => {
  expect(await generateMetadata({ params: params('fr') })).toMatchObject({
    alternates: { canonical: 'https://fbse.bj/demo/composants/c-venue-specs' },
    robots: { index: false, follow: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(Demo({ params: params('de') })).rejects.toMatchObject(introuvable);
  await expect(generateMetadata({ params: params('de') })).rejects.toMatchObject(introuvable);
});
