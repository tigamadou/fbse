import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import Demo, { generateMetadata } from './page';

vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  usePathname: () => '/demo/composants/c-site-footer',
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
  ['fr', 'Registre réel, sans réseau', 'Mentions légales'],
  ['en', 'Real registry, no social media', 'Legal notice'],
])('montre le pied complet puis celui du registre réel en %s', async (langue, reel, lien) => {
  const html = renderToStaticMarkup(await Demo({ params: params(langue) }));

  expect(html).toMatch(/^<footer class="c-site-footer">/);
  expect(html).toContain(`>${lien}</a>`);
  expect(html).toContain(`>${reel}</h2>`);
  for (const reseau of ['facebook', 'x', 'instagram', 'tiktok']) {
    expect(html).toContain(`href="https://example.com/${reseau}"`);
  }
});

test('ses métadonnées sont non indexées', async () => {
  expect(await generateMetadata({ params: params('fr') })).toMatchObject({
    alternates: { canonical: 'https://fbse.bj/demo/composants/c-site-footer' },
    robots: { index: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(Demo({ params: params('de') })).rejects.toMatchObject(introuvable);
  await expect(generateMetadata({ params: params('de') })).rejects.toMatchObject(introuvable);
});
