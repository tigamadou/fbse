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
  ['fr', 'Galerie d’un lieu'],
  ['en', 'Venue gallery'],
])('montre les galeries de 1, 2, 3, 4 et 12 photos, en %s', async (langue, titre) => {
  const html = renderToStaticMarkup(await Demo({ params: params(langue) }));

  expect(html).toContain(`>${titre}</h1>`);
  for (const n of [1, 2, 3, 4, 5]) expect(html).toContain(`c-venue-gallery--${n} `);
  expect(html.match(/<img [^>]*>/g)).toHaveLength(22);
  expect(html).toContain('src="/demo/photo-2-1200.svg?n=5"');
  // La description non traduite garde sa langue en anglais
  expect(html.match(/<li lang="fr">/g) ?? []).toHaveLength(langue === 'en' ? 1 : 0);
});

test('ses métadonnées sont non indexées et canoniques', async () => {
  expect(await generateMetadata({ params: params('fr') })).toMatchObject({
    alternates: { canonical: 'https://fbse.bj/demo/composants/c-venue-gallery' },
    robots: { index: false, follow: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(Demo({ params: params('de') })).rejects.toMatchObject(introuvable);
  await expect(generateMetadata({ params: params('de') })).rejects.toMatchObject(introuvable);
});
