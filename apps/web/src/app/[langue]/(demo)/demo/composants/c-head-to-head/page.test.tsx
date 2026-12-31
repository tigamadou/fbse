import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import DemoConfrontations, { generateMetadata } from './page';

const params = (langue: string) => Promise.resolve({ langue });

beforeEach(() => {
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

test.each([
  ['fr', 'Confrontations', 'Sans lien', 'Grande finale', ''],
  ['en', 'Head-to-head', 'Without link', 'Grand final', '/en'],
])('montre les confrontations en %s', async (langue, titre, exemple, tour, prefixe) => {
  const html = renderToStaticMarkup(await DemoConfrontations({ params: params(langue) }));

  expect(html).toContain(`>${titre}</h1>`);
  expect(html).toContain(`>${exemple}</h2>`);
  expect(html).toContain(` — ${tour}`);
  expect(html).toContain(`href="${prefixe}/demo/composants/c-head-to-head?tournoi=etape-2&amp;match=28"`);
  // Six liens pour « complet », un pour « unSeul », un pour « nuls » ; aucun sans adresse
  expect(html.match(/<a class="c-head-to-head__ligne"/g)).toHaveLength(7);
  expect(html.match(/<div class="c-head-to-head__ligne"/g)).toHaveLength(5);
});

test('ses métadonnées sont non indexées et canoniques', async () => {
  expect(await generateMetadata({ params: params('fr') })).toMatchObject({
    title: 'Confrontations',
    alternates: { canonical: 'https://fbse.bj/demo/composants/c-head-to-head' },
    robots: { index: false, follow: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(DemoConfrontations({ params: params('de') })).rejects.toMatchObject(introuvable);
  await expect(generateMetadata({ params: params('de') })).rejects.toMatchObject(introuvable);
});
