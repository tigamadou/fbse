import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { CAS, lireCas } from './cas';
import Demo, { generateMetadata } from './page';
import Plein, { generateMetadata as metadonneesPlein } from './plein/page';
import { GET } from './source/route';

const params = (langue: string) => Promise.resolve({ langue });
const proprietes = (langue: string, cas?: string) => ({
  params: params(langue),
  searchParams: Promise.resolve({ cas }),
});
const rendre = async (page: typeof Demo, langue: string, cas?: string) =>
  renderToStaticMarkup(await page(proprietes(langue, cas)));
const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

beforeEach(() => {
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

test.each([
  ['fr', 'Mode affichage en salle'],
  ['en', 'Venue display mode'],
])('la démonstration et le plein écran, en %s', async (langue, titre) => {
  const html = await rendre(Demo, langue);

  expect(html).toContain(`>${titre}</h1>`);
  expect(html).toContain('/plein?cas=13');
  for (const cas of Object.keys(CAS)) expect(html).toContain(`?cas=${cas}`);

  const plein = await rendre(Plein, langue, 'poules');
  expect(plein).toContain('c-bracket-display');
  expect(plein).toContain('<table');
  expect(plein).toContain('c-qr');
});

test.each(Object.keys(CAS))('la source sert le cas %s', async (cas) => {
  const reponse = GET(new Request(`http://site/source?cas=${cas}`));

  expect(await reponse.json()).toEqual(JSON.parse(JSON.stringify(CAS[lireCas(cas)]())));
});

test.each([undefined, 'toString'])('cas inconnu %o : la maquette', (valeur) => {
  expect(lireCas(valeur)).toBe('13');
});

test('en production, pas de source', () => {
  vi.stubEnv('FBSE_ENV', 'production');

  expect(GET(new Request('http://site/source')).status).toBe(404);
});

test('métadonnées non indexées, langue inconnue en 404', async () => {
  for (const [generer, chemin] of [
    [generateMetadata, ''],
    [metadonneesPlein, '/plein'],
  ] as const) {
    expect(await generer({ params: params('fr') })).toMatchObject({
      alternates: { canonical: `https://fbse.bj/demo/composants/c-bracket-display${chemin}` },
      robots: { index: false, follow: false },
    });
    await expect(generer({ params: params('de') })).rejects.toMatchObject(introuvable);
  }
  await expect(rendre(Demo, 'de')).rejects.toMatchObject(introuvable);
  await expect(rendre(Plein, 'de')).rejects.toMatchObject(introuvable);
});
