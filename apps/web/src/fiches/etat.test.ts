import { createServer, type RequestListener, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, expect, test, vi } from 'vitest';
import { lireEtat } from './etat';

let serveur: Server | undefined;

/** Lance une fausse API et rend la liste des chemins qu'on lui demande. */
async function api(reponse: RequestListener): Promise<(string | undefined)[]> {
  const chemins: (string | undefined)[] = [];
  serveur = createServer((requete, sortie) => {
    chemins.push(requete.url);
    reponse(requete, sortie);
  });
  await new Promise<void>((pret) => serveur!.listen(0, '127.0.0.1', pret));
  vi.stubEnv('API_URL', `http://127.0.0.1:${(serveur.address() as AddressInfo).port}`);
  return chemins;
}

const statut =
  (code: number): RequestListener =>
  (_, reponse) =>
    reponse.writeHead(code, { Location: '/ailleurs' }).end();

afterEach(() => {
  vi.unstubAllEnvs();
  serveur?.closeAllConnections();
  serveur?.close();
  serveur = undefined;
});

test.each([
  [204, 'present'],
  [200, 'present'],
  [404, 'introuvable'],
  [410, 'supprime'],
])('une réponse %i donne « %s »', async (code, etat) => {
  await api(statut(code));

  expect(await lireEtat('/api/v1/etats/actualites')).toBe(etat);
});

test.each([500, 502, 302, 401])('une réponse %i donne « indisponible », sans suivre de redirection', async (code) => {
  const chemins = await api(statut(code));

  expect(await lireEtat('/api/v1/etats/actualites')).toBe('indisponible');
  expect(chemins).toHaveLength(1);
});

test('API injoignable : indisponible', async () => {
  vi.stubEnv('API_URL', 'http://127.0.0.1:1');

  expect(await lireEtat('/api/v1/etats/actualites')).toBe('indisponible');
});

test('délai dépassé : indisponible', async () => {
  await api(() => {});

  expect(await lireEtat('/api/v1/etats/actualites', 100)).toBe('indisponible');
});

test('demande le chemin donné', async () => {
  const chemins = await api(statut(204));

  await lireEtat('/api/v1/etats/actualites/finale');

  expect(chemins).toEqual(['/api/v1/etats/actualites/finale']);
});

test('sans API_URL, l’erreur est levée', async () => {
  vi.stubEnv('API_URL', undefined);

  await expect(lireEtat('/api/v1/etats/actualites')).rejects.toThrow('API_URL');
});
