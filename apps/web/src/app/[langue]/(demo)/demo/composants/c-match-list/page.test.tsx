import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import DemoListeDeMatchs, { generateMetadata } from './page';

const params = (langue: string) => Promise.resolve({ langue });

beforeEach(() => {
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

test.each([
  ['fr', 'Liste de matchs', 'D’un profil', 'Victoire', 'Joueur non affiché', ''],
  ['en', 'Match list', 'Of a profile', 'Win', 'Player not shown', '/en'],
])('montre les listes en %s', async (langue, titre, exemple, victoire, masque, prefixe) => {
  const html = renderToStaticMarkup(await DemoListeDeMatchs({ params: params(langue) }));

  expect(html).toContain(`>${titre}</h1>`);
  expect(html).toContain(`>${exemple}</h2>`);
  expect(html).toContain(`>${victoire}</div>`);
  expect(html).toContain(`>${masque}</span>`);
  expect(html.match(/<li>/g)).toHaveLength(16);
  expect(html).toContain(`href="${prefixe}/demo/composants/c-match-list?match=29"`);
  expect(html.includes('<span lang="fr">')).toBe(langue === 'en');
});

test('ses métadonnées sont non indexées et canoniques', async () => {
  expect(await generateMetadata({ params: params('fr') })).toMatchObject({
    title: 'Liste de matchs',
    alternates: { canonical: 'https://fbse.bj/demo/composants/c-match-list' },
    robots: { index: false, follow: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(DemoListeDeMatchs({ params: params('de') })).rejects.toMatchObject(introuvable);
  await expect(generateMetadata({ params: params('de') })).rejects.toMatchObject(introuvable);
});
