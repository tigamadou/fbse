import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import DemoEnTeteDeMatch, { generateMetadata } from './page';

const params = (langue: string) => Promise.resolve({ langue });

beforeEach(() => {
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

test.each([
  ['fr', 'En-tête d’un match', 'Joueurs non affichés', 'Joueur non affiché', ''],
  ['en', 'Match header', 'Players not shown', 'Player not shown', '/en'],
])('montre les états de l’en-tête en %s', async (langue, titre, exemple, masque, prefixe) => {
  const html = renderToStaticMarkup(await DemoEnTeteDeMatch({ params: params(langue) }));

  expect(html).toContain(`>${titre}</h1>`);
  expect(html).toContain(`>${exemple}</h2>`);
  expect(html).toContain(`>${masque}<`);
  expect(html.match(/data-cas="/g)).toHaveLength(8);
  expect(html).toContain(`href="${prefixe}/demo/composants/c-match-header?participant=kpakpato"`);
});

test('ses métadonnées sont non indexées et canoniques', async () => {
  expect(await generateMetadata({ params: params('fr') })).toMatchObject({
    title: 'En-tête d’un match',
    alternates: { canonical: 'https://fbse.bj/demo/composants/c-match-header' },
    robots: { index: false, follow: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(DemoEnTeteDeMatch({ params: params('de') })).rejects.toMatchObject(introuvable);
  await expect(generateMetadata({ params: params('de') })).rejects.toMatchObject(introuvable);
});
