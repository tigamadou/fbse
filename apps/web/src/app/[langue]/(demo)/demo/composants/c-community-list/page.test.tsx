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
  ['fr', 'Liste de communautés', '1 membre'],
  ['en', 'Community list', '1 member'],
])('montre ses deux cas en %s', async (langue, titre, membre) => {
  const html = renderToStaticMarkup(await Demo({ params: params(langue) }));

  expect(html).toContain(`>${titre}</h1>`);
  for (const cas of ['liens', 'sans-liens']) expect(html).toContain(`data-cas="${cas}"`);
  expect(html.match(/<a class="c-community-list__ligne"/g)).toHaveLength(3);
  expect(html.match(/<div class="c-community-list__ligne"/g)).toHaveLength(3);
  // La ligne à zéro membre porte le nom seul
  expect(html.match(/class="c-community-list__membres"/g)).toHaveLength(5);
  expect(html).toContain(`>${membre}</span>`);
});

test('ses métadonnées sont non indexées et canoniques', async () => {
  expect(await generateMetadata({ params: params('fr') })).toMatchObject({
    title: 'Liste de communautés',
    alternates: { canonical: 'https://fbse.bj/demo/composants/c-community-list' },
    robots: { index: false, follow: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(Demo({ params: params('de') })).rejects.toMatchObject(introuvable);
  await expect(generateMetadata({ params: params('de') })).rejects.toMatchObject(introuvable);
});
