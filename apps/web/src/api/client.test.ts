import { createServer, type RequestListener, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, expect, test } from 'vitest';
import { lireSante } from './client';

let serveur: Server | undefined;

async function api(reponse: RequestListener): Promise<void> {
  serveur = createServer(reponse);
  await new Promise<void>((pret) => serveur!.listen(0, '127.0.0.1', pret));
  process.env.API_URL = `http://127.0.0.1:${(serveur.address() as AddressInfo).port}`;
}

afterEach(() => {
  serveur?.closeAllConnections();
  serveur?.close();
  serveur = undefined;
});

test.each([
  [200, { statut: 'ok', services: { base: true, cache: true, stockage: true } }],
  [503, { statut: 'degrade', services: { base: true, cache: false, stockage: true } }],
])("rend l'état donné par l'API avec le code %i", async (code, corps) => {
  const chemins: (string | undefined)[] = [];
  await api((requete, reponse) => {
    chemins.push(requete.url);
    reponse.writeHead(code, { 'Content-Type': 'application/json' }).end(JSON.stringify(corps));
  });

  expect(await lireSante()).toEqual(corps);
  expect(chemins).toEqual(['/api/v1/sante']);
});

test("rend null si l'API est injoignable", async () => {
  process.env.API_URL = 'http://127.0.0.1:1';

  expect(await lireSante()).toBeNull();
});

test("rend null si l'API ne répond pas à temps", async () => {
  await api(() => {});

  expect(await lireSante(50)).toBeNull();
});

test('rend null si la réponse ne vient pas de l’API', async () => {
  await api((_, reponse) => reponse.writeHead(502, { 'Content-Type': 'text/html' }).end('<h1>Bad Gateway</h1>'));

  expect(await lireSante()).toBeNull();
});
