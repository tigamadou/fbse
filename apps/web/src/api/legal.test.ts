import { createServer, type RequestListener, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, beforeEach, expect, test, vi, type MockInstance } from 'vitest';
import { lireLegal, type VersionLegale } from './legal';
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

const repondre =
  (code: number, type: string, corps: string): RequestListener =>
  (_, reponse) =>
    reponse.writeHead(code, { 'Content-Type': type }).end(corps);

const json = (code: number, corps: unknown) => repondre(code, 'application/json', JSON.stringify(corps));

/** Lignes écrites côté serveur, sans les laisser dans la sortie des tests. */
let journal: MockInstance<typeof console.error>;

const ecrit = () => journal.mock.calls.map((ligne) => ligne.map(String).join(' ')).join('\n');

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

type Reponse = paths['/api/v1/legal/{document}']['get']['responses'][200]['content']['application/json'];

const VERSION: Reponse = {
  document: 'cgu',
  numero: '0.1',
  mis_a_jour_le: '2026-12-24',
  provisoire: true,
  langue: 'en',
  introduction: 'Introduction.',
  articles: [{ cle: 'objet', titre: 'Purpose', corps: [{ type: 'paragraphe', texte: [{ texte: 'Text.' }] }] }],
};

test('demande le document dans la langue voulue', async () => {
  const chemins = await api(json(200, VERSION));

  await lireLegal('cgu', 'en');

  expect(chemins).toEqual(['/api/v1/legal/cgu?langue=en']);
});

test('rend la version sans rien journaliser', async () => {
  await api(json(200, VERSION));

  expect(await lireLegal('cgu', 'en')).toEqual({ etat: 'ok', version: VERSION });
  expect(journal).not.toHaveBeenCalled();
});

test('404 : « introuvable », sans rien journaliser', async () => {
  await api(json(404, { detail: 'Introuvable.' }));

  expect(await lireLegal('cgu', 'fr')).toEqual({ etat: 'introuvable' });
  expect(journal).not.toHaveBeenCalled();
});

test.each([
  ['une réponse 500', json(500, {}), 'statut 500'],
  ['un 200 vide', repondre(200, 'application/json', ''), ''],
  ['un 200 en HTML', repondre(200, 'text/html', '<h1>Bad Gateway</h1>'), ''],
])('%s donne « indisponible », cause écrite', async (_, reponse, cause) => {
  await api(reponse);

  expect(await lireLegal('cgu', 'fr')).toEqual({ etat: 'indisponible' });
  expect(ecrit()).toContain(`Document légal indisponible : /api/v1/legal/cgu : ${cause}`);
});

test('API injoignable : « indisponible »', async () => {
  vi.stubEnv('API_URL', 'http://127.0.0.1:1');

  expect(await lireLegal('cgu', 'fr')).toEqual({ etat: 'indisponible' });
  expect(ecrit()).toContain('Document légal indisponible : /api/v1/legal/cgu :');
});

test('pas de réponse en trois secondes : « indisponible »', { timeout: 10_000 }, async () => {
  await api(() => {});
  const debut = performance.now();

  expect(await lireLegal('cgu', 'fr')).toEqual({ etat: 'indisponible' });
  expect(performance.now() - debut).toBeGreaterThan(2900);
});

test('le schéma généré respecte les contrats', () => {
  const du = (reponse: Reponse) => {
    const version: VersionLegale = reponse;
    return version;
  };

  expect(du(VERSION)).toBe(VERSION);
});
