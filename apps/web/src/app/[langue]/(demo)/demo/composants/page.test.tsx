import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import Liste, { generateMetadata } from './page';

const params = (langue: string) => Promise.resolve({ langue });

beforeEach(() => {
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

test.each([
  ['fr', 'Composants', '/demo/composants/c-button'],
  ['en', 'Components', '/en/demo/composants/c-button'],
])('liste c-button avec un lien localisé en %s', async (langue, titre, adresse) => {
  const html = renderToStaticMarkup(await Liste({ params: params(langue) }));

  expect(html).toContain(`>${titre}</h1>`);
  expect(html).toContain(`href="${adresse}">c-button</a>`);
});

test('ses métadonnées sont non indexées', async () => {
  expect(await generateMetadata({ params: params('en') })).toMatchObject({
    title: 'Components',
    alternates: { canonical: 'https://fbse.bj/en/demo/composants' },
    robots: { index: false, follow: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(Liste({ params: params('de') })).rejects.toMatchObject(introuvable);
  await expect(generateMetadata({ params: params('de') })).rejects.toMatchObject(introuvable);
});
