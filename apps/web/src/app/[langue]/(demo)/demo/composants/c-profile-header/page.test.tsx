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
  ['fr', 'En-tête d’un profil'],
  ['en', 'Profile header'],
])('montre ses quatre cas en %s', async (langue, titre) => {
  const html = renderToStaticMarkup(await Demo({ params: params(langue) }));

  expect(html).toContain(`>${titre}</h1>`);
  for (const cas of ['complet', 'minimal', 'sans-partage', 'long']) expect(html).toContain(`data-cas="${cas}"`);
  expect(html.match(/<header class="c-profile-header"/g)).toHaveLength(4);
  // Deux cas nommés, deux sans nom
  expect(html.match(/c-profile-header__nom/g)).toHaveLength(2);
  expect(html).toContain('>Afi Houessou</p>');
  expect(html.match(/c-profile-header__actions/g)).toHaveLength(3);
});

test('ses métadonnées sont non indexées et canoniques', async () => {
  expect(await generateMetadata({ params: params('fr') })).toMatchObject({
    title: 'En-tête d’un profil',
    alternates: { canonical: 'https://fbse.bj/demo/composants/c-profile-header' },
    robots: { index: false, follow: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(Demo({ params: params('de') })).rejects.toMatchObject(introuvable);
  await expect(generateMetadata({ params: params('de') })).rejects.toMatchObject(introuvable);
});

test('le cas complet porte le nombre de tournois en individuel, le minimal non', async () => {
  const cas = renderToStaticMarkup(await Demo({ params: params('fr') }))
    .split('data-cas="')
    .slice(1);
  const bloc = (repere: string) => cas.find((texte) => texte.startsWith(`${repere}"`))!;

  expect(bloc('complet')).toContain('3\u00a0tournois en individuel');
  expect(bloc('minimal')).not.toContain('en individuel');
});
