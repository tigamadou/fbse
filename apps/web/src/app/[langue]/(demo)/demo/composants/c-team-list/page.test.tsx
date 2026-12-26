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
  ['fr', '', 'Liste de teams'],
  ['en', '/en', 'Team list'],
])('montre les trois cas en %s', async (langue, prefixe, titre) => {
  const html = renderToStaticMarkup(await Demo(proprietes(langue)));

  expect(html).toContain(`>${titre}</h1>`);
  expect(html.match(/<li/g)).toHaveLength(9);
  // Quatre vignettes avec liens, deux aux noms longs, aucune sans lien
  expect(html.match(/<a class="c-team-list__ligne"/g)).toHaveLength(6);
  expect(html.match(/<div class="c-team-list__ligne"/g)).toHaveLength(3);
  expect(html.match(/<img /g)).toHaveLength(1);
  expect(html).toContain(`href="${prefixe}/demo/composants/c-team-list"`);
});

test('ses métadonnées sont non indexées', async () => {
  expect(await generateMetadata(proprietes('fr'))).toMatchObject({
    alternates: { canonical: 'https://fbse.bj/demo/composants/c-team-list' },
    robots: { index: false, follow: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(Demo(proprietes('de'))).rejects.toMatchObject(introuvable);
  await expect(generateMetadata(proprietes('de'))).rejects.toMatchObject(introuvable);
});
