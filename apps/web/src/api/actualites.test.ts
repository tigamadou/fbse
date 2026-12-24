import { createServer, type RequestListener, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, beforeEach, expect, test, vi, type MockInstance } from 'vitest';
import { type Article, lireArticle, lireListe, type Liste } from './actualites';
import type { paths } from './schema';

let serveur: Server | undefined;

/** Lance une fausse API et rend la liste des chemins qu'on lui demande. */
async function api(reponse: RequestListener): Promise<string[]> {
  const chemins: string[] = [];
  serveur = createServer((requete, sortie) => {
    chemins.push(requete.url!);
    reponse(requete, sortie);
  });
  await new Promise<void>((pret) => serveur!.listen(0, '127.0.0.1', pret));
  vi.stubEnv('API_URL', `http://127.0.0.1:${(serveur.address() as AddressInfo).port}`);
  return chemins;
}

const json =
  (code: number, corps: unknown): RequestListener =>
  (_, reponse) =>
    reponse.writeHead(code, { 'Content-Type': 'application/json' }).end(JSON.stringify(corps));

const html =
  (code: number): RequestListener =>
  (_, reponse) =>
    reponse.writeHead(code, { 'Content-Type': 'text/html' }).end('<h1>Bad Gateway</h1>');

/** Lignes écrites côté serveur, sans les laisser dans la sortie des tests. */
let journal: MockInstance<typeof console.error>;

beforeEach(() => {
  journal = vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  journal.mockRestore();
  vi.unstubAllEnvs();
  serveur?.closeAllConnections();
  serveur?.close();
  serveur = undefined;
});

const RESUME = {
  slug: 'mon-article',
  categorie: 'competition' as const,
  titre: 'La coupe revient',
  chapo: 'Les inscriptions ouvrent.',
  langue: 'fr' as const,
  publie_le: '2026-10-24T09:00:00Z',
  minutes: 3,
  image: null,
};
const LISTE: Liste = { vedette: RESUME, articles: [RESUME], page: 1, par_page: 6, total: 1 };
const ARTICLE: Article = {
  ...RESUME,
  description_photo: '',
  legende: '',
  credit: '',
  signature: 'Service communication FBSE',
  corps: [{ type: 'paragraphe', texte: [{ texte: 'Bonjour' }] }],
  tournoi: null,
  lies: [],
  lien: { prefixe: 'a', code: 'sel-tk' },
};

test('lireListe transmet critères et langue', async () => {
  const chemins = await api(json(200, LISTE));

  await lireListe({ categorie: 'competition', q: 'sélection', page: 2 }, 'en');

  const demande = new URL(chemins[0]!, 'http://api');
  expect(demande.pathname).toBe('/api/v1/actualites');
  expect(Object.fromEntries(demande.searchParams)).toEqual({
    categorie: 'competition',
    q: 'sélection',
    page: '2',
    langue: 'en',
  });
});

test("lireListe n'envoie pas les critères absents", async () => {
  const chemins = await api(json(200, LISTE));

  await lireListe({ categorie: undefined, q: undefined, page: undefined }, 'fr');

  expect(chemins).toEqual(['/api/v1/actualites?langue=fr']);
});

test('lireListe rend la liste, sans rien journaliser', async () => {
  await api(json(200, LISTE));

  expect(await lireListe({}, 'fr')).toEqual({ etat: 'ok', liste: LISTE });
  expect(journal).not.toHaveBeenCalled();
});

// La saisie du visiteur ne doit paraître dans aucune ligne : seul le chemin est écrit, sans sa requête
test.each([
  ['500', json(500, { detail: 'panne' }), 'statut 500'],
  ['200 vide', ((_, r) => r.writeHead(200, { 'Content-Length': '0' }).end()) as RequestListener, 'statut 200'],
])('lireListe : une réponse %s donne « indisponible » et sa cause est écrite', async (_nom, reponse, cause) => {
  await api(reponse);

  expect(await lireListe({ q: 'secret' }, 'fr')).toEqual({ etat: 'indisponible' });
  expect(journal.mock.calls).toEqual([[`Actualités indisponibles : /api/v1/actualites : ${cause}`]]);
});

test('lireListe : un 200 en HTML donne « indisponible » et l’erreur est écrite', async () => {
  await api(html(200));

  expect(await lireListe({ q: 'secret' }, 'fr')).toEqual({ etat: 'indisponible' });
  expect(journal.mock.calls).toEqual([['Actualités indisponibles : /api/v1/actualites :', expect.any(Error)]]);
});

test('lireListe : API injoignable, « indisponible » et l’erreur est écrite, sans la saisie', async () => {
  vi.stubEnv('API_URL', 'http://127.0.0.1:1');

  expect(await lireListe({ q: 'secret' }, 'fr')).toEqual({ etat: 'indisponible' });
  expect(journal.mock.calls).toEqual([['Actualités indisponibles : /api/v1/actualites :', expect.any(Error)]]);
  expect(String((journal.mock.calls[0]![1] as Error).cause)).not.toContain('secret');
});

test('lireListe : pas de réponse en trois secondes, « indisponible »', { timeout: 10_000 }, async () => {
  await api(() => {});
  const debut = performance.now();

  expect(await lireListe({}, 'fr')).toEqual({ etat: 'indisponible' });
  expect(performance.now() - debut).toBeGreaterThan(2900);
});

test("lireArticle rend l'article", async () => {
  const chemins = await api(json(200, ARTICLE));

  expect(await lireArticle('mon-article', 'fr')).toEqual({ etat: 'ok', article: ARTICLE });
  expect(chemins).toEqual(['/api/v1/actualites/mon-article?langue=fr']);
  expect(journal).not.toHaveBeenCalled();
});

test.each([
  [404, 'introuvable'],
  [410, 'supprime'],
])('lireArticle : une réponse %i donne « %s », sans rien journaliser', async (code, etat) => {
  await api(json(code, { detail: etat }));

  expect(await lireArticle('mon-article', 'fr')).toEqual({ etat });
  expect(journal).not.toHaveBeenCalled();
});

test('lireArticle : une réponse 500 donne « indisponible » et sa cause est écrite', async () => {
  await api(json(500, { detail: 'panne' }));

  expect(await lireArticle('mon-article', 'fr')).toEqual({ etat: 'indisponible' });
  expect(journal.mock.calls).toEqual([['Actualités indisponibles : /api/v1/actualites/mon-article : statut 500']]);
});

test('lireArticle : API injoignable, « indisponible » et l’erreur est écrite', async () => {
  vi.stubEnv('API_URL', 'http://127.0.0.1:1');

  expect(await lireArticle('mon-article', 'fr')).toEqual({ etat: 'indisponible' });
  expect(journal.mock.calls).toEqual([
    ['Actualités indisponibles : /api/v1/actualites/mon-article :', expect.any(Error)],
  ]);
});

test.each([
  ['..', '..'],
  ['a/b', 'a/b'],
  ['vide', ''],
  ['201 caractères', 'a'.repeat(201)],
])("lireArticle n'appelle pas l'API pour un slug mal formé (%s)", async (_nom, slug) => {
  const chemins = await api(json(200, ARTICLE));

  expect(await lireArticle(slug, 'fr')).toEqual({ etat: 'introuvable' });
  expect(chemins).toEqual([]);
});

test('lireArticle accepte un slug de 200 caractères', async () => {
  const chemins = await api(json(200, ARTICLE));

  await lireArticle('a'.repeat(200), 'fr');

  expect(chemins).toHaveLength(1);
});

test('le schéma généré respecte les contrats', () => {
  type Reponse<R extends '/api/v1/actualites' | '/api/v1/actualites/{slug}'> =
    paths[R]['get']['responses'][200]['content']['application/json'];
  // Vérifié par « make typecheck » : un schéma qui s'écarte ne compile plus
  const commeListe = (reponse: Reponse<'/api/v1/actualites'>): Liste => reponse;
  const commeArticle = (reponse: Reponse<'/api/v1/actualites/{slug}'>): Article => reponse;

  expect(commeListe(LISTE)).toBe(LISTE);
  expect(commeArticle(ARTICLE)).toBe(ARTICLE);
});
