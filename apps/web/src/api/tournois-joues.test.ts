import { createServer, type RequestListener, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, beforeEach, expect, test, vi, type MockInstance } from 'vitest';
import type { paths } from './schema';
import { lireTournoisJoues, type TournoisJoues } from './tournois-joues';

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

const JOUES: TournoisJoues = { base: 0, total: 0, page: 1, par_page: 20, tournois: [] };

test('demande la première page dans la langue, sans rien journaliser', async () => {
  const chemins = await api(json(200, JOUES));

  expect(await lireTournoisJoues('joueurs', 'kpakpato', 'en')).toEqual({ etat: 'ok', joues: JOUES });
  expect(chemins).toEqual(['/api/v1/joueurs/kpakpato/tournois?langue=en']);
  expect(journal).not.toHaveBeenCalled();
});

test('une page demandée suit dans la requête', async () => {
  const chemins = await api(json(200, JOUES));

  await lireTournoisJoues('joueurs', 'dossou_fc', 'fr', 2);

  expect(chemins).toEqual(['/api/v1/joueurs/dossou_fc/tournois?langue=fr&page=2']);
});

test('les tournois d’une team', async () => {
  const chemins = await api(json(200, JOUES));

  await lireTournoisJoues('teams', 'cotonou-titans', 'fr');

  expect(chemins).toEqual(['/api/v1/teams/cotonou-titans/tournois?langue=fr']);
});

test.each(['joueurs', 'teams'] as const)('%s, 404 : « introuvable », sans rien journaliser', async (de) => {
  await api(json(404, { detail: 'introuvable' }));

  expect(await lireTournoisJoues(de, 'kpakpato', 'fr')).toEqual({ etat: 'introuvable' });
  expect(journal).not.toHaveBeenCalled();
});

test.each([
  ['joueurs', 'Joueurs'],
  ['teams', 'Teams'],
] as const)('%s, 500 : « indisponible » et sa cause est écrite', async (de, libelle) => {
  await api(json(500, { detail: 'panne' }));

  expect(await lireTournoisJoues(de, 'abc', 'fr')).toEqual({ etat: 'indisponible' });
  expect(journal.mock.calls).toEqual([[`${libelle} indisponibles : /api/v1/${de}/abc/tournois : statut 500`]]);
});

test('un 200 vide donne « indisponible »', async () => {
  await api((_, r) => void r.writeHead(200).end());

  expect(await lireTournoisJoues('joueurs', 'abc', 'fr')).toEqual({ etat: 'indisponible' });
});

test('API injoignable : « indisponible »', async () => {
  vi.stubEnv('API_URL', 'http://127.0.0.1:1');

  expect(await lireTournoisJoues('teams', 'abc', 'fr')).toEqual({ etat: 'indisponible' });
  expect(journal.mock.calls).toEqual([['Teams indisponibles : /api/v1/teams/abc/tournois :', expect.any(Error)]]);
});

test('pas de réponse en trois secondes : « indisponible »', { timeout: 10_000 }, async () => {
  await api(() => {});
  const debut = performance.now();

  expect(await lireTournoisJoues('joueurs', 'abc', 'fr')).toEqual({ etat: 'indisponible' });
  expect(performance.now() - debut).toBeGreaterThan(2900);
});

test.each(['..', 'é', 'a/b', '', 'a'.repeat(201)])(
  'aucune demande pour une adresse mal formée « %s »',
  async (slug) => {
    const chemins = await api(json(200, JOUES));

    expect(await lireTournoisJoues('joueurs', slug, 'fr')).toEqual({ etat: 'introuvable' });
    expect(chemins).toEqual([]);
  },
);

test('le schéma généré respecte le contrat', () => {
  type Joueur = paths['/api/v1/joueurs/{slug}/tournois']['get']['responses'][200]['content']['application/json'];
  type Team = paths['/api/v1/teams/{slug}/tournois']['get']['responses'][200]['content']['application/json'];
  // Vérifié par « make typecheck », dans les deux sens : un schéma qui s'écarte ne compile plus
  const lues = (joueur: Joueur, team: Team): TournoisJoues[] => [joueur, team];
  const ecrites = (joues: TournoisJoues): [Joueur, Team] => [joues, joues];

  expect(lues(...ecrites(JOUES))).toEqual([JOUES, JOUES]);
});
