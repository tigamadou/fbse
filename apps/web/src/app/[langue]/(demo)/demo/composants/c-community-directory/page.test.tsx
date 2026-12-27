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
  ['fr', 'Annuaire des communautés'],
  ['en', 'Community directory'],
])('montre ses cinq cartes en %s', async (langue, titre) => {
  const html = renderToStaticMarkup(await Demo({ params: params(langue) }));

  expect(html).toContain(`>${titre}</h1>`);
  expect(html).toContain('data-cas="annuaire"');
  expect(html.match(/<article class="c-community-directory__carte"/g)).toHaveLength(5);
  // Une carte sans lien publié ; une autre sans fiche
  expect(html.match(/class="c-community-directory__qr"/g)).toHaveLength(4);
  expect(html.match(/class="c-community-directory__lien"/g)).toHaveLength(4);
  expect(html).not.toContain('<img');
});

test('ses métadonnées sont non indexées et canoniques', async () => {
  expect(await generateMetadata({ params: params('fr') })).toMatchObject({
    title: 'Annuaire des communautés',
    alternates: { canonical: 'https://fbse.bj/demo/composants/c-community-directory' },
    robots: { index: false, follow: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(Demo({ params: params('de') })).rejects.toMatchObject(introuvable);
  await expect(generateMetadata({ params: params('de') })).rejects.toMatchObject(introuvable);
});
