import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import DemoCarrousel, { generateMetadata } from './page';

const params = (langue: string) => Promise.resolve({ langue });
const searchParams = (cas?: string) => Promise.resolve(cas === undefined ? {} : { cas });
const rendre = async (langue: string, cas?: string) =>
  renderToStaticMarkup(await DemoCarrousel({ params: params(langue), searchParams: searchParams(cas) }));
const diapos = (html: string) => html.match(/role="group"/g)?.length ?? 0;

beforeEach(() => {
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

test.each([
  [undefined, 5],
  ['cinq', 5],
  ['inconnu', 5],
  ['un', 1],
  ['aucun', 0],
  ['sans-photo', 5],
  ['longs', 5],
  ['sans-lien', 5],
])('chaque cas rend le bon nombre de diapositives (%s : %i)', async (cas, nombre) => {
  expect(diapos(await rendre('fr', cas))).toBe(nombre);
});

test('les cinq articles ont des photos distinctes', async () => {
  const { articlesDemo } = await import('./articles');
  const adresses = articlesDemo('cinq', 'fr').map((a) => a.image!.adresse);

  expect(new Set(adresses).size).toBe(5);
});

test('sans photo et sans lien', async () => {
  expect(await rendre('fr', 'sans-photo')).not.toContain('<img');
  const sansLien = await rendre('fr', 'sans-lien');
  expect(sansLien).not.toContain('Lire l’article');
  expect(sansLien).not.toContain('Toutes les actualités');
});

test.each([
  ['fr', 'Carrousel de l’accueil', '/demo/composants/c-hero-carousel?cas=un'],
  ['en', 'Home carousel', '/en/demo/composants/c-hero-carousel?cas=un'],
])('donne un lien vers chaque cas, en %s', async (langue, titre, adresse) => {
  const html = await rendre(langue, 'un');

  expect(html).toContain(`>${titre}</h1>`);
  expect(html.match(/\?cas=[a-z-]+"/g)!.length).toBeGreaterThanOrEqual(6);
  expect(html).toContain(`href="${adresse}" aria-current="page"`);
  // Les articles de démonstration sont dans la langue de la page
  expect(html).not.toContain('lang="fr"');
});

test("la page n'est pas indexée", async () => {
  expect(await generateMetadata({ params: params('fr') })).toMatchObject({
    title: 'Carrousel de l’accueil',
    alternates: { canonical: 'https://fbse.bj/demo/composants/c-hero-carousel' },
    robots: { index: false, follow: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(rendre('de')).rejects.toMatchObject(introuvable);
  await expect(generateMetadata({ params: params('de') })).rejects.toMatchObject(introuvable);
});
