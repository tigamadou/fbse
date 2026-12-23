import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import Demo, { generateMetadata } from './page';

vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  usePathname: () => '/demo/composants/c-lang-switch',
  useSearchParams: () => new URLSearchParams(),
}));

const params = (langue: string) => Promise.resolve({ langue });

beforeEach(() => {
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

test.each([
  ['fr', 'Sur fond sombre', 'Langue'],
  ['en', 'On a dark background', 'Language'],
])('montre le choix de langue clair et sombre en %s', async (langue, sombre, libelle) => {
  const html = renderToStaticMarkup(await Demo({ params: params(langue) }));

  expect(html).toContain(`>${sombre}</h2>`);
  expect(html).toContain(`role="group" aria-label="${libelle}"`);
  expect(html).toContain('c-lang-switch--sombre');
  expect(html).toContain('href="/en/demo/composants/c-lang-switch"');
});

test('ses métadonnées sont non indexées', async () => {
  expect(await generateMetadata({ params: params('fr') })).toMatchObject({
    alternates: { canonical: 'https://fbse.bj/demo/composants/c-lang-switch' },
    robots: { index: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(Demo({ params: params('de') })).rejects.toMatchObject(introuvable);
  await expect(generateMetadata({ params: params('de') })).rejects.toMatchObject(introuvable);
});
