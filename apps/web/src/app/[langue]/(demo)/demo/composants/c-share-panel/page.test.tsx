import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import DemoPartage, { generateMetadata } from './page';

const params = (langue: string) => Promise.resolve({ langue });
const rendre = async (langue: string) => renderToStaticMarkup(await DemoPartage({ params: params(langue) }));

beforeEach(() => {
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

test.each([
  ['fr', 'Panneau Partager', 'Open National Tekken 8 — Étape 3', '/qr/d/otk3'],
  ['en', 'Share panel', 'Open National Tekken 8 — Stage 3', '/en/qr/d/otk3'],
])('les sept cas sont rendus en %s', async (langue, titre, nom, pleinEcran) => {
  const html = await rendre(langue);

  expect(html).toContain(`>${titre}</h1>`);
  for (const cas of ['defaut', 'inscription', 'long', 'sans-surtitre', 'compact', 'choix', 'choix-complet'])
    expect(html).toContain(`data-cas="${cas}"`);
  expect(html.match(/<dialog /g)).toHaveLength(7);
  expect(html).toContain(nom);
  expect(html).toContain(`href="${pleinEcran}"`);
  expect(html).toContain('value="fbse.bj/i/otk3"');
  expect(html).toContain('value="fbse.bj/d/abcdefghij-12345"');
  expect(html).toContain('value="fbse.bj/a/sel-tk"');
  expect(html.match(/c-share-panel__declencheur--compact/g)).toHaveLength(1);
  const radios = html.split('data-cas="').map((bloc) => bloc.match(/type="radio"/g)?.length ?? 0);
  // Avant les repères, puis les sept cas : la fiche et deux groupes, puis la fiche et les six plateformes
  expect(radios).toEqual([0, 0, 0, 0, 0, 0, 3, 7]);
  expect(html).toContain('value="fbse.bj/k/demo"');
  // Le contenu est servi dans la langue de la page
  expect(html).not.toContain('<span lang=');
});

test('ses métadonnées sont non indexées', async () => {
  expect(await generateMetadata({ params: params('fr') })).toMatchObject({
    title: 'Panneau Partager',
    alternates: { canonical: 'https://fbse.bj/demo/composants/c-share-panel' },
    robots: { index: false, follow: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(rendre('de')).rejects.toMatchObject(introuvable);
  await expect(generateMetadata({ params: params('de') })).rejects.toMatchObject(introuvable);
});
