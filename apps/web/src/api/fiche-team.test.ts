import { createServer, type RequestListener, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, beforeEach, expect, test, vi, type MockInstance } from 'vitest';
import type { paths } from './schema';
import { lireFicheTeam, type FicheTeam } from './fiche-team';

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

const FICHE: FicheTeam = {
  slug: 'cotonou-titans',
  nom: 'Cotonou Titans',
  tag: 'CTN',
  logo: null,
  ville: 'Cotonou',
  departement: { cle: 'littoral', nom: 'Littoral' },
  jeux: [],
  creation: null,
  club: null,
  membres: 0,
  non_affiches: 0,
  effectif: [],
  passages: [],
  absents_historique: 0,
  lien: { prefixe: 'e', code: 'ctn' },
  tournois: { nombre: 0, derniers: [] },
};

const CHEMIN = '/api/v1/teams';

test('lireFicheTeam demande la fiche et la rend, sans rien journaliser', async () => {
  const chemins = await api(json(200, FICHE));

  expect(await lireFicheTeam('cotonou-titans', 'fr')).toEqual({ etat: 'ok', team: FICHE });
  expect(chemins).toEqual([`${CHEMIN}/cotonou-titans?langue=fr`]);
  expect(journal).not.toHaveBeenCalled();
});

test('une adresse à souligné est demandée', async () => {
  const chemins = await api(json(200, FICHE));

  await lireFicheTeam('dossou_fc', 'fr');

  expect(chemins).toEqual([`${CHEMIN}/dossou_fc?langue=fr`]);
});

test('404 : « introuvable », sans rien journaliser', async () => {
  await api(json(404, { detail: 'introuvable' }));

  expect(await lireFicheTeam('cotonou-titans', 'fr')).toEqual({ etat: 'introuvable' });
  expect(journal).not.toHaveBeenCalled();
});

test.each([410, 500])('une réponse %i donne « indisponible » et sa cause est écrite', async (statut) => {
  await api(json(statut, { detail: 'panne' }));

  expect(await lireFicheTeam('cotonou-titans', 'fr')).toEqual({ etat: 'indisponible' });
  expect(journal.mock.calls).toEqual([[`Teams indisponibles : ${CHEMIN}/cotonou-titans : statut ${statut}`]]);
});

test('un 200 vide donne « indisponible »', async () => {
  await api((_, r) => void r.writeHead(200).end());

  expect(await lireFicheTeam('cotonou-titans', 'fr')).toEqual({ etat: 'indisponible' });
});

test('un 200 en HTML donne « indisponible »', async () => {
  await api((_, r) => void r.writeHead(200, { 'Content-Type': 'text/html' }).end('<h1>Bad Gateway</h1>'));

  expect(await lireFicheTeam('cotonou-titans', 'fr')).toEqual({ etat: 'indisponible' });
  expect(journal.mock.calls).toEqual([[`Teams indisponibles : ${CHEMIN}/cotonou-titans :`, expect.any(Error)]]);
});

test('API injoignable : « indisponible »', async () => {
  vi.stubEnv('API_URL', 'http://127.0.0.1:1');

  expect(await lireFicheTeam('cotonou-titans', 'fr')).toEqual({ etat: 'indisponible' });
});

test('pas de réponse en trois secondes : « indisponible »', { timeout: 10_000 }, async () => {
  await api(() => {});
  const debut = performance.now();

  expect(await lireFicheTeam('cotonou-titans', 'fr')).toEqual({ etat: 'indisponible' });
  expect(performance.now() - debut).toBeGreaterThan(2900);
});

test.each([
  ['..', '..'],
  ['é', 'é'],
  ['a/b', 'a/b'],
  ['vide', ''],
  ['201 caractères', 'a'.repeat(201)],
])('aucune demande pour une adresse mal formée (%s)', async (_nom, adresse) => {
  const chemins = await api(json(200, FICHE));

  expect(await lireFicheTeam(adresse, 'fr')).toEqual({ etat: 'introuvable' });
  expect(chemins).toEqual([]);
});

test('le schéma généré respecte le contrat', () => {
  type Servie = paths['/api/v1/teams/{slug}']['get']['responses'][200]['content']['application/json'];
  // Vérifié par « make typecheck », dans les deux sens : un schéma qui s'écarte ne compile plus
  const lue = (servie: Servie): FicheTeam => servie;
  const ecrite = (fiche: FicheTeam): Servie => fiche;


  expect(ecrite(lue(FICHE))).toBe(FICHE);
});

test('la langue de la page est transmise', async () => {
  const chemins = await api(json(200, FICHE));

  await lireFicheTeam('cotonou-titans', 'en');

  expect(chemins).toEqual([`${CHEMIN}/cotonou-titans?langue=en`]);
});
