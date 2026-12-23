import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import DemoBouton, { generateMetadata } from './page';

const params = (langue: string) => Promise.resolve({ langue });

beforeEach(() => {
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

test.each([
  ['fr', 'Bouton', 'S’inscrire', 'En cours d’envoi'],
  ['en', 'Button', 'Register', 'Sending'],
])('rend les trois variantes, les trois tailles et les états en %s', async (langue, titre, libelle, enCours) => {
  const html = renderToStaticMarkup(await DemoBouton({ params: params(langue) }));

  expect(html).toContain(`>${titre}</h1>`);
  expect(html).toContain(libelle);
  expect(html).toContain(`>${enCours}</h2>`);
  for (const variante of ['principal', 'secondaire', 'tertiaire']) {
    for (const taille of [40, 44, 48]) expect(html).toContain(`c-button--${variante} c-button--${taille}`);
  }
  for (const marque of [
    'c-button--pleine',
    'c-button__icone',
    'disabled=""',
    'aria-busy="true"',
    'aria-disabled="true"',
    'c-demo__exemple--sombre',
  ]) {
    expect(html).toContain(marque);
  }
});

test('ses métadonnées sont non indexées, canoniques sur /demo/composants/c-button', async () => {
  expect(await generateMetadata({ params: params('fr') })).toMatchObject({
    title: 'Bouton',
    alternates: { canonical: 'https://fbse.bj/demo/composants/c-button' },
    robots: { index: false, follow: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(DemoBouton({ params: params('de') })).rejects.toMatchObject(introuvable);
  await expect(generateMetadata({ params: params('de') })).rejects.toMatchObject(introuvable);
});
