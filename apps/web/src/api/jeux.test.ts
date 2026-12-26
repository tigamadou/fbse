import { createServer, type RequestListener, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, beforeEach, expect, test, vi, type MockInstance } from 'vitest';
import { lireJeux, type JeuResume, type ListeJeux } from './jeux';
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

const JEU: JeuResume = {
  slug: 'tekken-8',
  nom: 'Tekken 8',
  code: 'TK8',
  editeur: 'Bandai Namco',
  genre: 'Combat',
  langue: 'fr',
  format: '1v1',
  plateformes: ['PS5', 'PC'],
  logo: null,
  tournois: 0,
  joueurs: 0,
};
const LISTE: ListeJeux = { jeux: [JEU] };
const CHEMIN = '/api/v1/jeux';

test('lireJeux demande la liste dans la langue voulue', async () => {
  const chemins = await api(json(200, LISTE));

  await lireJeux('en');

  expect(chemins).toEqual([`${CHEMIN}?langue=en`]);
});

test('lireJeux rend les jeux, sans l’enveloppe et sans rien journaliser', async () => {
  await api(json(200, LISTE));

  expect(await lireJeux('fr')).toEqual({ etat: 'ok', jeux: [JEU] });
  expect(journal).not.toHaveBeenCalled();
});

test.each([404, 500])('une réponse %i donne « indisponible » et sa cause est écrite', async (statut) => {
  await api(json(statut, { detail: 'panne' }));

  expect(await lireJeux('fr')).toEqual({ etat: 'indisponible' });
  expect(journal.mock.calls).toEqual([[`Jeux indisponibles : ${CHEMIN} : statut ${statut}`]]);
});

test.each([
  ['vide', (_: unknown, r: Parameters<RequestListener>[1]) => r.writeHead(200).end()],
  [
    'en HTML',
    (_: unknown, r: Parameters<RequestListener>[1]) =>
      r.writeHead(200, { 'Content-Type': 'text/html' }).end('<h1>Bad Gateway</h1>'),
  ],
])('un 200 %s donne « indisponible »', async (_nom, reponse) => {
  await api(reponse);

  expect(await lireJeux('fr')).toEqual({ etat: 'indisponible' });
  expect(journal.mock.calls[0]![0]).toContain(`Jeux indisponibles : ${CHEMIN} :`);
});

test('API injoignable : « indisponible »', async () => {
  vi.stubEnv('API_URL', 'http://127.0.0.1:1');

  expect(await lireJeux('fr')).toEqual({ etat: 'indisponible' });
  expect(journal.mock.calls).toEqual([[`Jeux indisponibles : ${CHEMIN} :`, expect.any(Error)]]);
});

test('pas de réponse en trois secondes : « indisponible »', { timeout: 10_000 }, async () => {
  await api(() => {});
  const debut = performance.now();

  expect(await lireJeux('fr')).toEqual({ etat: 'indisponible' });
  expect(performance.now() - debut).toBeGreaterThan(2900);
});

test('le schéma généré respecte le contrat de la liste', () => {
  type Servie = paths['/api/v1/jeux']['get']['responses'][200]['content']['application/json'];
  // Vérifié par « make typecheck », dans les deux sens
  const lue = (servie: Servie): ListeJeux => servie;
  const ecrite = (liste: ListeJeux): Servie => liste;

  expect(ecrite(lue(LISTE))).toBe(LISTE);
});
