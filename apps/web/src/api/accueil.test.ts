import { createServer, type RequestListener, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, expect, expectTypeOf, test, vi } from 'vitest';
import { lireAccueil } from './accueil';
import type { Accueil } from './contenus';
import type { paths } from './schema';

let serveur: Server | undefined;

async function api(reponse: RequestListener): Promise<void> {
  serveur = createServer(reponse);
  await new Promise<void>((pret) => serveur!.listen(0, '127.0.0.1', pret));
  vi.stubEnv('API_URL', `http://127.0.0.1:${(serveur.address() as AddressInfo).port}`);
}

afterEach(() => {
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
});

test.each([
  [500, 'application/json', '{"detail":"panne"}'],
  [400, 'application/json', '{"detail":"langue"}'],
  [502, 'text/html', '<h1>Bad Gateway</h1>'],
  [200, 'application/json', 'pas du JSON'],
])('rend null sur une réponse %i « %s » : %s', async (code, type, corps) => {
  await api((_, reponse) => reponse.writeHead(code, { 'Content-Type': type }).end(corps));

  expect(await lireAccueil('fr')).toBeNull();
});

test('rend null si l’API est injoignable', async () => {
  vi.stubEnv('API_URL', 'http://127.0.0.1:1');

  expect(await lireAccueil('fr')).toBeNull();
});

test('rend null si elle ne répond pas à temps', async () => {
  await api(() => {});

  expect(await lireAccueil('fr', 50)).toBeNull();
});

test('une API_URL absente est une erreur, pas une panne', async () => {
  vi.stubEnv('API_URL', '');

  await expect(lireAccueil('fr')).rejects.toThrow('API_URL');
});

// Prouvé par « make typecheck », pas par Vitest
test('le schéma généré correspond au type Accueil', () => {
  expectTypeOf<
    paths['/api/v1/accueil']['get']['responses'][200]['content']['application/json']
  >().toExtend<Accueil>();
});
