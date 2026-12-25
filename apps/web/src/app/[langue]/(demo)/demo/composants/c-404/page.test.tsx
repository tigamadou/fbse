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
  ['fr', 'Cette page n’existe pas ou a été déplacée'],
  ['en', 'This page does not exist or has been moved'],
])('montre la page 404 en %s', async (langue, titre) => {
  const html = renderToStaticMarkup(await Demo(proprietes(langue)));

  expect(html).toContain('<main class="c-404">');
  expect(html).toContain(`>${titre}</h1>`);
});

test('ses métadonnées sont non indexées', async () => {
  expect(await generateMetadata(proprietes('fr'))).toMatchObject({
    title: 'Page introuvable',
    alternates: { canonical: 'https://fbse.bj/demo/composants/c-404' },
    robots: { index: false, follow: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(Demo(proprietes('de'))).rejects.toMatchObject(introuvable);
  await expect(generateMetadata(proprietes('de'))).rejects.toMatchObject(introuvable);
});
