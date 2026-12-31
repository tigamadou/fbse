import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import Cible from './cible/[...chemin]/page';
import { CAS, lireCas } from './cas';
import Demo, { generateMetadata } from './page';
import { GET } from './source/route';

const params = (langue: string) => Promise.resolve({ langue });
const rendre = async (langue: string, cas?: string) =>
  renderToStaticMarkup(await Demo({ params: params(langue), searchParams: Promise.resolve({ cas }) }));
const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

beforeEach(() => {
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

test.each([
  ['fr', 'Tableau à déplacer et zoomer'],
  ['en', 'Pan and zoom bracket'],
])('un tableau et le choix des cas, en %s', async (langue, titre) => {
  const html = await rendre(langue);

  expect(html).toContain(`>${titre}</h1>`);
  expect(html).toContain('c-bracket-canvas__cadre');
  for (const cas of Object.keys(CAS)) expect(html).toContain(`?cas=${cas}`);
});

test.each(Object.keys(CAS))('le cas %s se rend et sa source le sert', async (cas) => {
  const reponse = GET(new Request(`http://site/source?cas=${cas}`));

  expect(await reponse.json()).toEqual(JSON.parse(JSON.stringify(CAS[lireCas(cas)]())));
  expect(await rendre('fr', cas)).toContain('data-numero="');
});

test('les cas couvrent le direct, les noms de douze caractères et les camps masqués', () => {
  expect(CAS['13']().matchs.find((m) => m.etat === 'en-direct')?.numero).toBe(29);
  expect(JSON.stringify(CAS['128']())).toContain('Champion_001');
  const masques = CAS.masque().matchs;
  expect(masques.some((m) => m.a.genre === 'masque' && m.b.genre === 'masque')).toBe(true);
  expect(masques.some((m) => [m.a.genre, m.b.genre].sort().join() === 'exempt,masque')).toBe(true);
  expect(masques.some((m) => m.a.genre === 'exempt' && m.b.genre === 'exempt')).toBe(true);
});

test.each([undefined, 'toString', ['13']])('cas inconnu %o : la maquette', (valeur) => {
  expect(lireCas(valeur)).toBe('13');
});

test('les adresses des liens répondent', async () => {
  const cible = async (langue: string) =>
    renderToStaticMarkup(await Cible({ params: Promise.resolve({ langue, chemin: ['matchs', '9'] }) }));

  expect(await cible('fr')).toContain('matchs/9');
  await expect(cible('de')).rejects.toMatchObject(introuvable);
});

test('en production, pas de source', () => {
  vi.stubEnv('FBSE_ENV', 'production');

  expect(GET(new Request('http://site/source')).status).toBe(404);
});

test('ses métadonnées sont non indexées, une langue inconnue répond 404', async () => {
  expect(await generateMetadata({ params: params('fr') })).toMatchObject({
    alternates: { canonical: 'https://fbse.bj/demo/composants/c-bracket-canvas' },
    robots: { index: false, follow: false },
  });
  await expect(generateMetadata({ params: params('de') })).rejects.toMatchObject(introuvable);
  await expect(rendre('de')).rejects.toMatchObject(introuvable);
});
