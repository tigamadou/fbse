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
  ['fr', 'Frise des dates clés', ['Six dates', 'Une seule date', 'Titre long']],
  ['en', 'Key dates timeline', ['Six dates', 'A single date', 'Long title']],
])('montre les exemples en %s', async (langue, titre, exemples) => {
  const html = renderToStaticMarkup(await Demo({ params: params(langue) }));

  expect(html).toContain(`>${titre}</h1>`);
  for (const exemple of exemples) expect(html).toContain(`>${exemple}</h2>`);
  expect(html.match(/<li class="c-timeline__etape[ "]/g)).toHaveLength(8);
  // Les exemples sont traduits : aucun texte à marquer
  expect(html).not.toContain(' lang="');
});

test('ses métadonnées sont non indexées et canoniques', async () => {
  expect(await generateMetadata({ params: params('fr') })).toMatchObject({
    title: 'Frise des dates clés',
    alternates: { canonical: 'https://fbse.bj/demo/composants/c-timeline' },
    robots: { index: false, follow: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(Demo({ params: params('de') })).rejects.toMatchObject(introuvable);
  await expect(generateMetadata({ params: params('de') })).rejects.toMatchObject(introuvable);
});
