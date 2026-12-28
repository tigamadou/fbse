import { createServer, type RequestListener, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, beforeEach, expect, test, vi, type MockInstance } from 'vitest';
import type { paths } from './schema';
import { lireFicheJoueur, type FicheJoueur } from './fiche-joueur';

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

const FICHE: FicheJoueur = {
  slug: 'kpakpato',
  pseudo: 'Kpakpato',
  nom: null,
  image: null,
  departement: null,
  jeux: [],
  depuis: '2026-03',
  teams: [],
  gamertags: [],
  passages: [],
  lien: { prefixe: 'j', code: 'kpakpato' },
  tournois: { nombre: 0, derniers: [] },
};

const CHEMIN = '/api/v1/joueurs';

test('lireFicheJoueur demande la fiche et la rend, sans rien journaliser', async () => {
  const chemins = await api(json(200, FICHE));

  expect(await lireFicheJoueur('kpakpato', 'fr')).toEqual({ etat: 'ok', joueur: FICHE });
  expect(chemins).toEqual([`${CHEMIN}/kpakpato?langue=fr`]);
  expect(journal).not.toHaveBeenCalled();
});

test('une adresse à souligné est demandée', async () => {
  const chemins = await api(json(200, FICHE));

  await lireFicheJoueur('dossou_fc', 'fr');

  expect(chemins).toEqual([`${CHEMIN}/dossou_fc?langue=fr`]);
});

test('404 : « introuvable », sans rien journaliser', async () => {
  await api(json(404, { detail: 'introuvable' }));

  expect(await lireFicheJoueur('kpakpato', 'fr')).toEqual({ etat: 'introuvable' });
  expect(journal).not.toHaveBeenCalled();
});

test.each([410, 500])('une réponse %i donne « indisponible » et sa cause est écrite', async (statut) => {
  await api(json(statut, { detail: 'panne' }));

  expect(await lireFicheJoueur('kpakpato', 'fr')).toEqual({ etat: 'indisponible' });
  expect(journal.mock.calls).toEqual([[`Joueurs indisponibles : ${CHEMIN}/kpakpato : statut ${statut}`]]);
});

test('un 200 vide donne « indisponible »', async () => {
  await api((_, r) => void r.writeHead(200).end());

  expect(await lireFicheJoueur('kpakpato', 'fr')).toEqual({ etat: 'indisponible' });
});

test('un 200 en HTML donne « indisponible »', async () => {
  await api((_, r) => void r.writeHead(200, { 'Content-Type': 'text/html' }).end('<h1>Bad Gateway</h1>'));

  expect(await lireFicheJoueur('kpakpato', 'fr')).toEqual({ etat: 'indisponible' });
  expect(journal.mock.calls).toEqual([[`Joueurs indisponibles : ${CHEMIN}/kpakpato :`, expect.any(Error)]]);
});

test('API injoignable : « indisponible »', async () => {
  vi.stubEnv('API_URL', 'http://127.0.0.1:1');

  expect(await lireFicheJoueur('kpakpato', 'fr')).toEqual({ etat: 'indisponible' });
});

test('pas de réponse en trois secondes : « indisponible »', { timeout: 10_000 }, async () => {
  await api(() => {});
  const debut = performance.now();

  expect(await lireFicheJoueur('kpakpato', 'fr')).toEqual({ etat: 'indisponible' });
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

  expect(await lireFicheJoueur(adresse, 'fr')).toEqual({ etat: 'introuvable' });
  expect(chemins).toEqual([]);
});

test('le schéma généré respecte le contrat', () => {
  type Servie = paths['/api/v1/joueurs/{slug}']['get']['responses'][200]['content']['application/json'];
  // Vérifié par « make typecheck », dans les deux sens : un schéma qui s'écarte ne compile plus
  const lue = (servie: Servie): FicheJoueur => servie;
  const ecrite = (fiche: FicheJoueur): Servie => fiche;


  expect(ecrite(lue(FICHE))).toBe(FICHE);
});

test('la langue de la page est transmise', async () => {
  const chemins = await api(json(200, FICHE));

  await lireFicheJoueur('kpakpato', 'en');

  expect(chemins).toEqual([`${CHEMIN}/kpakpato?langue=en`]);
});
