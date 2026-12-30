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

const pseudos = (html: string) =>
  [...html.matchAll(/<h2 class="c-card__titre">(?:<a[^>]*>)?([^<]*)/g)].map(([, pseudo]) => pseudo);

beforeEach(() => {
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

test.each([
  ['fr', 'Annuaire des joueurs', 'joueurs'],
  ['en', 'Player directory', 'players'],
])('compose l’annuaire, en %s : deux joueurs par page, en tableau', async (langue, titre, nom) => {
  const html = await rendre({}, langue);

  expect(html).toContain(`>${titre}</h1>`);
  // Les chiffres passent avant les lettres
  expect(pseudos(html)).toEqual(['229_Fighter', 'Ayaba']);
  expect(html).toContain('<table');
  expect(html).toContain(`1–2`);
  expect(html).toContain(` 7 ${nom}<`);
  expect(html).toContain('c-alphabet-index');
  expect(html).toContain('c-view-switch');
  expect(html).not.toContain('c-filter-chips');
});

test('le tri, la page et la vue viennent de l’adresse', async () => {
  expect(pseudos(await rendre({ tri: 'pseudo', sens: 'desc' }))[0]).toBe('Zangbéto le Gardien de Porto-Novo');
  expect(pseudos(await rendre({ page: '2' }))).not.toContain('Ayaba');
  expect(await rendre({ vue: 'cartes' })).not.toContain('<table');
});

test.each([
  [{ q: 'seNA' }, ['Sèna']],
  [{ q: 'rodrigue kpak' }, ['Kpakpato']],
  [{ jeu: 'football' }, ['Ayaba', 'Sèna']],
  [{ departement: 'oueme' }, ['Sèna', 'Zangbéto le Gardien de Porto-Novo']],
  [{ team: 'titans' }, ['Kpakpato', 'Sèna']],
  [{ lettre: 'K' }, ['Kpakpato', 'Kpakpatokpakpatokpakpatokpakpatokpakpato']],
  [{ lettre: '#' }, ['229_Fighter']],
])('filtre d’après %o', async (parametres, attendus) => {
  expect(pseudos(await rendre(parametres))).toEqual(attendus);
});

test('les filtres actifs sont rappelés par des puces', async () => {
  const html = await rendre({ jeu: 'football', departement: 'oueme', team: 'titans', lettre: 'S' });

  expect(html).toContain('c-filter-chips');
  for (const libelle of ['Jeu de football', 'Ouémé', '[CTN] Cotonou Titans']) expect(html).toContain(libelle);
});

test('une valeur inconnue est ignorée', async () => {
  expect(pseudos(await rendre({ jeu: 'inconnu', lettre: '?' }))).toEqual(['229_Fighter', 'Ayaba']);
});

test('sans résultat, un message remplace la liste', async () => {
  expect(await rendre({ q: 'zzz' })).toContain('Aucun joueur trouvé pour «\u00a0zzz\u00a0»');
  expect(await rendre({ departement: 'oueme', jeu: 'combat', team: 'titans', lettre: 'A' })).toContain(
    '>Aucun joueur trouvé<',
  );
});

test('ses métadonnées sont non indexées', async () => {
  expect(await generateMetadata(proprietes('fr'))).toMatchObject({
    alternates: { canonical: 'https://fbse.bj/demo/composants/c-player-directory' },
    robots: { index: false, follow: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(Demo(proprietes('de'))).rejects.toMatchObject(introuvable);
  await expect(generateMetadata(proprietes('de'))).rejects.toMatchObject(introuvable);
});

test.each([
  ['fr', 'K', 'Lettre K', '/demo/composants/c-player-directory?jeu=combat'],
  ['fr', '#', 'Autres caractères', '/demo/composants/c-player-directory?jeu=combat'],
  ['en', 'K', 'Letter K', '/en/demo/composants/c-player-directory?jeu=combat'],
])('en %s, la lettre choisie (%s) a sa puce, qui la retire', async (langue, lettre, libelle, adresse) => {
  const html = await rendre({ jeu: 'combat', lettre, page: '2' }, langue);
  const puces = /<ul role="list" class="c-filter-chips".*?<\/ul>/.exec(html)![0];

  expect(puces).toMatch(
    new RegExp(`href="${adresse.replace('?', '\\?')}"><span class="c-filter-chips__puce">(?:(?!</a>).)*${libelle}`),
  );
});

test('triée par tournois joués, dans les deux sens', async () => {
  expect(pseudos(await rendre({ tri: 'tournois', sens: 'desc' }))).toEqual(['Sèna', 'Kpakpato']);
  expect(pseudos(await rendre({ tri: 'tournois' }))).toEqual(['Mawuena', 'Kpakpatokpakpatokpakpatokpakpatokpakpato']);
});
