import { createServer, type RequestListener, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, expect, test } from 'vitest';
import { lireLien, type LienCourt } from './liens';

let serveur: Server | undefined;

/** Lance une fausse API et rend la liste des chemins qu'on lui demande. */
async function api(reponse: RequestListener): Promise<(string | undefined)[]> {
  const chemins: (string | undefined)[] = [];
  serveur = createServer((requete, sortie) => {
    chemins.push(requete.url);
    reponse(requete, sortie);
  });
  await new Promise<void>((pret) => serveur!.listen(0, '127.0.0.1', pret));
  process.env.API_URL = `http://127.0.0.1:${(serveur.address() as AddressInfo).port}`;
  return chemins;
}

const json =
  (code: number, corps: unknown): RequestListener =>
  (_, reponse) =>
    reponse.writeHead(code, { 'Content-Type': 'application/json' }).end(JSON.stringify(corps));

afterEach(() => {
  serveur?.closeAllConnections();
  serveur?.close();
  serveur = undefined;
});

const LIEN: LienCourt = {
  prefixe: 'd',
  code: 'otk3',
  adresse_courte: 'https://fbse.bj/d/otk3',
  page: '/demo/composants',
  titre: 'Open National Tekken 8 — Stage 3',
  surtitre: 'Tournament · Tekken 8',
  langue: 'en',
};

test('rend le lien', async () => {
  const chemins = await api(json(200, LIEN));

  expect(await lireLien('d', 'otk3', 'en')).toEqual({ etat: 'ok', lien: LIEN });
  expect(chemins).toEqual(['/api/v1/liens/d/otk3?langue=en']);
});

test.each([
  [404, 'introuvable'],
  [410, 'supprime'],
  [500, 'indisponible'],
])('une réponse %i donne « %s »', async (code, etat) => {
  await api(json(code, { detail: etat }));

  expect(await lireLien('d', 'otk3', 'fr')).toEqual({ etat });
});

test.each([502, 200])('rend indisponible si une réponse %i ne vient pas de l’API', async (code) => {
  await api((_, reponse) => reponse.writeHead(code, { 'Content-Type': 'text/html' }).end('<h1>Bad Gateway</h1>'));

  expect(await lireLien('d', 'otk3', 'fr')).toEqual({ etat: 'indisponible' });
});

test("rend indisponible si l'API est injoignable", async () => {
  process.env.API_URL = 'http://127.0.0.1:1';

  expect(await lireLien('d', 'otk3', 'fr')).toEqual({ etat: 'indisponible' });
});

test("rend indisponible si l'API ne répond pas en trois secondes", { timeout: 10_000 }, async () => {
  await api(() => {});
  const debut = performance.now();

  expect(await lireLien('d', 'otk3', 'fr')).toEqual({ etat: 'indisponible' });
  expect(performance.now() - debut).toBeGreaterThan(2900);
});

test.each([
  ['d', '..'],
  ['d', 'a/b'],
  ['d', 'a'],
  ['d', 'a'.repeat(17)],
  ['..', 'otk3'],
  ['dd', 'otk3'],
])("n'appelle pas l'API pour un lien mal formé (%s/%s)", async (prefixe, code) => {
  const chemins = await api(json(200, LIEN));

  expect(await lireLien(prefixe, code, 'fr')).toEqual({ etat: 'introuvable' });
  expect(chemins).toEqual([]);
});
