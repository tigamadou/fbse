import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import Demo, { generateMetadata } from './page';

vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  usePathname: () => '/demo/composants/c-site-header',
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
  ['fr', 'Registre réel', 'Compétitions', '/tournois'],
  ['en', 'Real registry', 'Competitions', '/en/tournois'],
])('montre l’en-tête complet puis celui du registre réel en %s', async (langue, reel, libelle, adresse) => {
  const html = renderToStaticMarkup(await Demo({ params: params(langue) }));

  expect(html).toMatch(/^<a class="c-skip-link" href="#contenu">[^<]+<\/a><header class="c-site-header">/);
  expect(html.indexOf(`href="${adresse}"`)).toBeLessThan(html.indexOf('<main'));
  expect(html).toContain(`>${libelle}</a>`);
  expect(html).toContain(`>${reel}</h2>`);
  expect(html).toContain('href="/en/demo/composants/c-site-header"');
});

test('ses métadonnées sont non indexées', async () => {
  expect(await generateMetadata({ params: params('fr') })).toMatchObject({
    alternates: { canonical: 'https://fbse.bj/demo/composants/c-site-header' },
    robots: { index: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(Demo({ params: params('de') })).rejects.toMatchObject(introuvable);
  await expect(generateMetadata({ params: params('de') })).rejects.toMatchObject(introuvable);
});
