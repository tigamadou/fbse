import { createServer, type RequestListener, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, beforeEach, expect, test, vi, type MockInstance } from 'vitest';
import type { paths } from './schema';
import { lireTextes, type Textes } from './textes';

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

const TEXTES: Textes = {
  total: 1,
  familles: [{ cle: 'statuts', total: 1 }],
  documents: [
    {
      famille: 'statuts',
      titre: 'Statuts',
      langue: 'fr',
      version: '2.0',
      adopte_le: '2025-03-14',
      format: 'PDF',
      taille: 412_000,
      langue_fichier: 'fr',
      adresse: '/media/fbse-statuts.pdf',
    },
  ],
};

test('transmet famille, recherche et langue, sans les critères absents', async () => {
  const chemins = await api(json(200, TEXTES));

  await lireTextes({ famille: 'statuts', q: 'règlement' }, 'en');
  await lireTextes({ famille: undefined, q: undefined }, 'fr');

  const demande = new URL(chemins[0]!, 'http://api');
  expect(demande.pathname).toBe('/api/v1/federation/textes');
  expect(Object.fromEntries(demande.searchParams)).toEqual({ famille: 'statuts', q: 'règlement', langue: 'en' });
  expect(chemins[1]).toBe('/api/v1/federation/textes?langue=fr');
});

test('rend les textes sans rien journaliser', async () => {
  await api(json(200, TEXTES));

  expect(await lireTextes({}, 'fr')).toEqual({ etat: 'ok', textes: TEXTES });
  expect(journal).not.toHaveBeenCalled();
});

test.each([
  ['une réponse 500', json(500, {}), 'statut 500'],
  ['un 200 vide', repondre(200, 'application/json', ''), ''],
  ['un 200 en HTML', repondre(200, 'text/html', '<h1>Bad Gateway</h1>'), ''],
])('%s donne « indisponible », cause écrite sans la saisie', async (_, reponse, cause) => {
  await api(reponse);

  expect(await lireTextes({ q: 'saisie-privee' }, 'fr')).toEqual({ etat: 'indisponible' });
  expect(ecrit()).toContain(`Textes indisponibles : /api/v1/federation/textes : ${cause}`);
  expect(ecrit()).not.toContain('saisie-privee');
});

test('API injoignable : « indisponible », sans la saisie dans la cause', async () => {
  vi.stubEnv('API_URL', 'http://127.0.0.1:1');

  expect(await lireTextes({ q: 'saisie-privee' }, 'fr')).toEqual({ etat: 'indisponible' });
  expect(ecrit()).toContain('Textes indisponibles');
  expect(ecrit()).not.toContain('saisie-privee');
});

test('pas de réponse en trois secondes : « indisponible »', { timeout: 10_000 }, async () => {
  await api(() => {});
  const debut = performance.now();

  expect(await lireTextes({}, 'fr')).toEqual({ etat: 'indisponible' });
  expect(performance.now() - debut).toBeGreaterThan(2900);
});

test('le schéma généré respecte les contrats', () => {
  const du = (reponse: paths['/api/v1/federation/textes']['get']['responses'][200]['content']['application/json']) => {
    const textes: Textes = reponse;
    return textes;
  };

  expect(du(TEXTES)).toBe(TEXTES);
});
