import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, expect, test, vi } from 'vitest';
import { api } from './client';

let serveur: Server | undefined;

afterEach(() => {
  vi.unstubAllEnvs();
  serveur?.closeAllConnections();
  serveur?.close();
  serveur = undefined;
});

test('api() appelle l’adresse de API_URL', async () => {
  const chemins: (string | undefined)[] = [];
  serveur = createServer((requete, reponse) => {
    chemins.push(requete.url);
    reponse.writeHead(200, { 'Content-Type': 'application/json' }).end('{"statut":"ok"}');
  });
  await new Promise<void>((pret) => serveur!.listen(0, '127.0.0.1', pret));
  vi.stubEnv('API_URL', `http://127.0.0.1:${(serveur.address() as AddressInfo).port}`);

  const { data } = await api().GET('/api/v1/sante');

  expect(data).toEqual({ statut: 'ok' });
  expect(chemins).toEqual(['/api/v1/sante']);
});

test('api() refuse une API_URL absente', () => {
  vi.stubEnv('API_URL', '');

  expect(() => api()).toThrow('API_URL');
});
