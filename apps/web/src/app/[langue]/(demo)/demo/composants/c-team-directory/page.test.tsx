import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { Parametres } from '@/composants/FilterChips/adresse';
import Demo, { generateMetadata } from './page';

vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  useRouter: () => ({ push: vi.fn() }),
}));

const proprietes = (langue: string, parametres: Parametres = {}) => ({
  params: Promise.resolve({ langue }),
  searchParams: Promise.resolve(parametres),
});

const rendre = async (parametres: Parametres = {}, langue = 'fr') =>
  renderToStaticMarkup(await Demo(proprietes(langue, parametres))).replaceAll('&amp;', '&');

const noms = (html: string) =>
  [...html.matchAll(/<h2 class="c-card__titre">(?:<a[^>]*>)?([^<]*)/g)].map(([, nom]) => nom!.trim());

/** Toutes les pages de la démonstration, dans l'ordre */
const tous = async (parametres: Parametres = {}) => {
  const pages = await Promise.all(['1', '2', '3'].map((page) => rendre({ ...parametres, page })));
  return pages.flatMap(noms);
};

const LONG = 'Les Gardiens des Nuits de Porto-Novo et de la vallée de l’Ouémé';

beforeEach(() => {
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

test.each([
  ['fr', 'Annuaire des teams', 'teams'],
  ['en', 'Team directory', 'teams'],
])('compose l’annuaire, en %s : deux teams par page, en cartes', async (langue, titre, nom) => {
  const html = await rendre({}, langue);

  expect(html).toContain(`>${titre}</h1>`);
  expect(noms(html)).toEqual(['Akpakpa FC', 'Borgou Eagles']);
  expect(html).not.toContain('<table');
  expect(html).toContain(` 5 ${nom}<`);
  expect(html).toContain('c-view-switch');
  expect(html).not.toContain('c-alphabet-index');
  expect(html).not.toContain('c-filter-chips');
});

test('la vue et la page viennent de l’adresse', async () => {
  expect(await rendre({ vue: 'tableau' })).toContain('<table');
  expect(noms(await rendre({ page: '3' }))).toEqual([LONG]);
});

test('trie par nom dans les deux sens', async () => {
  expect((await tous({ tri: 'nom', sens: 'desc' }))[0]).toBe(LONG);
});

test.each(['asc', 'desc'])('trie par ancienneté (%s), la team sans date à la fin', async (sens) => {
  const ordre = await tous({ tri: 'anciennete', sens });

  expect(ordre).toHaveLength(5);
  expect(ordre[0]).toBe(sens === 'asc' ? 'Cotonou Titans' : LONG);
  expect(ordre.at(-1)).toBe('Dassa Zone');
});

test.each([
  [{ q: 'ctn' }, ['Cotonou Titans']],
  [{ q: 'ZONE' }, ['Dassa Zone']],
  [{ jeu: 'football' }, ['Borgou Eagles', 'Cotonou Titans']],
  [{ ville: 'Parakou' }, ['Borgou Eagles']],
  [{ departement: 'oueme' }, [LONG]],
  [{ club: 'affilie' }, ['Akpakpa FC', 'Cotonou Titans']],
  [{ club: 'non-affilie', ville: 'Cotonou' }, []],
])('filtre d’après %o', async (parametres, attendus) => {
  expect(noms(await rendre(parametres))).toEqual(attendus);
});

test('les filtres actifs sont rappelés par des puces', async () => {
  const html = await rendre({ jeu: 'football', ville: 'Cotonou', departement: 'littoral', club: 'affilie' });

  expect(html).toContain('c-filter-chips');
  for (const libelle of ['Jeu de football', 'Cotonou', 'Littoral', 'Affiliées à un club']) {
    expect(html).toContain(libelle);
  }
});

test('une valeur inconnue est ignorée', async () => {
  expect(noms(await rendre({ jeu: 'x', ville: 'x', club: 'x', tri: 'x' }))).toEqual(['Akpakpa FC', 'Borgou Eagles']);
});

test('sans résultat, un message remplace la liste', async () => {
  expect(await rendre({ q: 'zzz' })).toContain('Aucune team trouvée pour «\u00a0zzz\u00a0»');
  expect(await rendre({ club: 'non-affilie', ville: 'Cotonou' })).toContain('>Aucune team trouvée<');
});

test('ses métadonnées sont non indexées', async () => {
  expect(await generateMetadata(proprietes('fr'))).toMatchObject({
    alternates: { canonical: 'https://fbse.bj/demo/composants/c-team-directory' },
    robots: { index: false, follow: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(Demo(proprietes('de'))).rejects.toMatchObject(introuvable);
  await expect(generateMetadata(proprietes('de'))).rejects.toMatchObject(introuvable);
});

test('triée par tournois joués, dans les deux sens', async () => {
  expect((await tous({ tri: 'tournois', sens: 'desc' }))[0]).toBe('Borgou Eagles');
  expect((await tous({ tri: 'tournois' }))[0]).toBe('Dassa Zone');
});
