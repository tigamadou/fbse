import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import DemoPhoto, { generateMetadata } from './page';

const params = (langue: string) => Promise.resolve({ langue });

beforeEach(() => {
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

test.each([
  ['fr', 'Photo', 'Différée'],
  ['en', 'Photo', 'Lazy'],
])('montre les quatre cas en %s', async (langue, titre, exemple) => {
  const html = renderToStaticMarkup(await DemoPhoto({ params: params(langue) }));

  expect(html).toContain(`>${titre}</h1>`);
  expect(html).toContain(`>${exemple}</h2>`);
  const images = html.match(/<img [^>]*>/g) ?? [];
  expect(images).toHaveLength(4);
  expect(images.filter((i) => i.includes('loading="lazy"'))).toHaveLength(3);
  // Une image sans déclinaison n'a pas de srcset
  expect(images.filter((i) => /srcset=/i.test(i))).toHaveLength(3);
  expect(images.filter((i) => i.includes('alt=""'))).toHaveLength(1);
});

test('ses métadonnées sont non indexées et canoniques', async () => {
  expect(await generateMetadata({ params: params('fr') })).toMatchObject({
    title: 'Photo',
    alternates: { canonical: 'https://fbse.bj/demo/composants/c-photo' },
    robots: { index: false, follow: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(DemoPhoto({ params: params('de') })).rejects.toMatchObject(introuvable);
  await expect(generateMetadata({ params: params('de') })).rejects.toMatchObject(introuvable);
});
