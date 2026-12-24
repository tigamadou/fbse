import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import Demo, { generateMetadata } from './page';

const proprietes = (langue: string, famille?: string) => ({
  params: Promise.resolve({ langue }),
  searchParams: Promise.resolve({ famille }),
});
const BASE = '/demo/composants/c-document-list';

beforeEach(() => {
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

test.each([
  ['fr', '', 'Liste de documents', 'Statuts'],
  ['en', '/en', 'Document list', 'Articles of association'],
])('montre ses quatre états en %s', async (langue, prefixe, titre, famille) => {
  const html = renderToStaticMarkup(await Demo(proprietes(langue)));

  expect(html).toContain(`>${titre}</h1>`);
  expect(html.match(/class="c-demo__exemple"/g)).toHaveLength(4);
  expect(html).toContain(`>${famille}</h2>`);
  expect(html).toContain(`href="${prefixe}${BASE}?famille=statuts"`);
  expect(html.match(/class="c-empty-state"/g)).toHaveLength(2);
});

test('la famille de l’adresse devient la pastille active ; une inconnue est ignorée', async () => {
  const active = async (famille: string) =>
    /<a[^>]*aria-current="true"[^>]*href="([^"]*)"/.exec(
      renderToStaticMarkup(await Demo(proprietes('fr', famille))),
    )![1];

  expect(await active('statuts')).toBe(`${BASE}?famille=statuts`);
  expect(await active('xx')).toBe(BASE);
});

test('ses métadonnées sont non indexées', async () => {
  expect(await generateMetadata(proprietes('fr'))).toMatchObject({
    alternates: { canonical: `https://fbse.bj${BASE}` },
    robots: { index: false, follow: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(Demo(proprietes('de'))).rejects.toMatchObject(introuvable);
  await expect(generateMetadata(proprietes('de'))).rejects.toMatchObject(introuvable);
});
