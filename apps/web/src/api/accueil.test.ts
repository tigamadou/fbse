import { createServer, type RequestListener, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, beforeEach, expect, expectTypeOf, test, vi, type MockInstance } from 'vitest';
import { lireAccueil } from './accueil';
import type { Accueil } from './contenus';
import type { paths } from './schema';

let serveur: Server | undefined;

async function api(reponse: RequestListener): Promise<void> {
  serveur = createServer(reponse);
  await new Promise<void>((pret) => serveur!.listen(0, '127.0.0.1', pret));
  vi.stubEnv('API_URL', `http://127.0.0.1:${(serveur.address() as AddressInfo).port}`);
}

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

const VIDE: Accueil = {
  carrousel: [],
  actualites: [],
  chiffres: [{ cle: 'joueurs', valeur: 12 }],
  tournois: [],
  jeux: [],
  communautes: [],
  associations: [],
  partenaires: [],
};

test('rend l’accueil donné par l’API et transmet la langue', async () => {
  const chemins: (string | undefined)[] = [];
  await api((requete, reponse) => {
    chemins.push(requete.url);
    reponse.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(VIDE));
  });

  expect(await lireAccueil('en')).toEqual(VIDE);
  expect(chemins).toEqual(['/api/v1/accueil?langue=en']);
  expect(journal).not.toHaveBeenCalled();
});

test.each([
  [500, 'application/json', '{"detail":"panne"}'],
  [400, 'application/json', '{"detail":"langue"}'],
  [502, 'text/html', '<h1>Bad Gateway</h1>'],
])('rend null sur une réponse %i « %s » : %s, et écrit le statut', async (code, type, corps) => {
  await api((_, reponse) => reponse.writeHead(code, { 'Content-Type': type }).end(corps));

  expect(await lireAccueil('fr')).toBeNull();
  // Le chemin seul, sans la requête
  expect(journal.mock.calls).toEqual([[`Accueil indisponible : /api/v1/accueil : statut ${code}`]]);
});

test('rend null sur un 200 vide et écrit le statut', async () => {
  await api((_, reponse) => reponse.writeHead(200, { 'Content-Length': '0' }).end());

  expect(await lireAccueil('fr')).toBeNull();
  expect(journal.mock.calls).toEqual([['Accueil indisponible : /api/v1/accueil : statut 200']]);
});

test('rend null sur un 200 illisible et écrit l’erreur', async () => {
  await api((_, reponse) => reponse.writeHead(200, { 'Content-Type': 'application/json' }).end('pas du JSON'));

  expect(await lireAccueil('fr')).toBeNull();
  expect(journal.mock.calls).toEqual([['Accueil indisponible : /api/v1/accueil :', expect.any(Error)]]);
});

test('rend null si l’API est injoignable et écrit l’erreur', async () => {
  vi.stubEnv('API_URL', 'http://127.0.0.1:1');

  expect(await lireAccueil('fr')).toBeNull();
  expect(journal.mock.calls).toEqual([['Accueil indisponible : /api/v1/accueil :', expect.anything()]]);
});

test('rend null si elle ne répond pas à temps et écrit l’erreur', async () => {
  await api(() => {});

  expect(await lireAccueil('fr', 50)).toBeNull();
  expect(journal.mock.calls).toEqual([['Accueil indisponible : /api/v1/accueil :', expect.anything()]]);
});

test('une API_URL absente est une erreur, pas une panne', async () => {
  vi.stubEnv('API_URL', '');

  await expect(lireAccueil('fr')).rejects.toThrow('API_URL');
});

// Prouvé par « make typecheck », pas par Vitest
test('le schéma généré correspond au type Accueil', () => {
  expectTypeOf<paths['/api/v1/accueil']['get']['responses'][200]['content']['application/json']>().toExtend<Accueil>();
});
