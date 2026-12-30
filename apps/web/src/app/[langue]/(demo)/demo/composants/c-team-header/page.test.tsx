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
  ['fr', 'En-tête d’une team'],
  ['en', 'Team header'],
])('montre ses quatre cas en %s', async (langue, titre) => {
  const html = renderToStaticMarkup(await Demo({ params: params(langue) }));

  expect(html).toContain(`>${titre}</h1>`);
  for (const cas of ['complet', 'logo', 'minimal', 'long']) expect(html).toContain(`data-cas="${cas}"`);
  expect(html.match(/<header class="c-team-header"/g)).toHaveLength(4);
  expect(html.match(/c-team-header__actions/g)).toHaveLength(3);
});

test('ses métadonnées sont non indexées et canoniques', async () => {
  expect(await generateMetadata({ params: params('fr') })).toMatchObject({
    title: 'En-tête d’une team',
    alternates: { canonical: 'https://fbse.bj/demo/composants/c-team-header' },
    robots: { index: false, follow: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(Demo({ params: params('de') })).rejects.toMatchObject(introuvable);
  await expect(generateMetadata({ params: params('de') })).rejects.toMatchObject(introuvable);
});

test('le club n’est un lien que dans le cas complet et ses variantes, jamais dans le cas long', async () => {
  const html = renderToStaticMarkup(await Demo({ params: params('fr') }));
  const cas = html.split('data-cas="').slice(1);
  const avecLien = cas.filter((bloc) => bloc.includes('class="c-team-header__club"')).map((bloc) => bloc.split('"')[0]);

  expect(avecLien).toEqual(['complet']);
  expect(html).toContain('<a class="c-team-header__club" href="#">');
});

test('le cas complet porte le nombre de tournois joués, le minimal non', async () => {
  const cas = renderToStaticMarkup(await Demo({ params: params('fr') }))
    .split('data-cas="')
    .slice(1);
  const bloc = (repere: string) => cas.find((texte) => texte.startsWith(`${repere}"`))!;

  expect(bloc('complet')).toContain('3\u00a0tournois joués');
  expect(bloc('minimal')).not.toContain('tournois joués');
});
