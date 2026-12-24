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
  ['fr', 'Méthode de sélection', 'Cinq étapes longues', 0],
  // Le seul texte servi en français : son accroche et sa liste
  ['en', 'Selection method', 'Five long steps', 2],
])('montre les quatre cas en %s', async (langue, titre, cas, marques) => {
  const html = renderToStaticMarkup(await Demo(proprietes(langue)));

  expect(html).toContain(`>${titre}</h1>`);
  expect(html).toContain(`>${cas}</h2>`);
  expect([...html.matchAll(/data-cas="([a-z]+)"/g)].map((m) => m[1])).toEqual(['trois', 'une', 'cinq', 'anglais']);
  expect(html.match(/<li class="c-method-block__etape">/g)).toHaveLength(3 + 1 + 5 + 3);
  expect(html.match(/lang="fr"/g) ?? []).toHaveLength(marques);
});

test('ses métadonnées sont non indexées', async () => {
  expect(await generateMetadata(proprietes('fr'))).toMatchObject({
    alternates: { canonical: 'https://fbse.bj/demo/composants/c-method-block' },
    robots: { index: false, follow: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(Demo(proprietes('de'))).rejects.toMatchObject(introuvable);
  await expect(generateMetadata(proprietes('de'))).rejects.toMatchObject(introuvable);
});
