import { createServer, type RequestListener, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { ImageServie } from './images';
import { type Bureau, lireBureau } from './bureau';

/** Contrat du § 16 : le schéma généré doit s'y conformer (vérifié par `make typecheck`). */
type Langue = 'fr' | 'en';
type Attendu = {
  mandat: { debut: number; fin: number } | null;
  membres: { nom: string; fonction: string; presentation: string; langue: Langue; image: ImageServie | null }[];
  commissions: {
    nom: string;
    role: string;
    description: string;
    langue: Langue;
    presidence: string;
    membres: number;
  }[];
  ligues: {
    departement: string;
    etat: 'active' | 'en-creation';
    responsable: string;
    role: 'president' | 'correspondant' | '';
  }[];
};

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

const json =
  (code: number, corps: unknown): RequestListener =>
  (_, reponse) =>
    reponse.writeHead(code, { 'Content-Type': 'application/json' }).end(JSON.stringify(corps));

const BUREAU: Bureau = {
  mandat: { debut: 2025, fin: 2029 },
  membres: [{ nom: 'Prénom Nom', fonction: 'Président', presentation: '', langue: 'fr', image: null }],
  commissions: [],
  ligues: [{ departement: 'Ouémé', etat: 'active', responsable: '', role: '' }],
};

let journal: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  journal = vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  serveur?.closeAllConnections();
  serveur?.close();
  serveur = undefined;
});

const DEBUT = 'Bureau indisponible : /api/v1/federation/bureau :';

test('demande le bureau dans la langue', async () => {
  const chemins = await api(json(200, BUREAU));

  await lireBureau('en');

  expect(chemins).toEqual(['/api/v1/federation/bureau?langue=en']);
});

test('rend le bureau', async () => {
  await api(json(200, BUREAU));

  expect(await lireBureau('fr')).toEqual({ etat: 'ok', bureau: BUREAU });
  expect(journal).not.toHaveBeenCalled();
});

test('indisponible pour une réponse 500, et le statut est écrit', async () => {
  await api(json(500, { detail: 'erreur' }));

  expect(await lireBureau('fr')).toEqual({ etat: 'indisponible' });
  expect(journal).toHaveBeenCalledWith(`${DEBUT} statut 500`);
});

test('indisponible pour une réponse 200 en HTML', async () => {
  await api((_, reponse) => reponse.writeHead(200, { 'Content-Type': 'text/html' }).end('<h1>Bad Gateway</h1>'));

  expect(await lireBureau('fr')).toEqual({ etat: 'indisponible' });
  expect(journal).toHaveBeenCalledWith(DEBUT, expect.any(Error));
});

test('indisponible si l’API est injoignable', async () => {
  vi.stubEnv('API_URL', 'http://127.0.0.1:1');

  expect(await lireBureau('fr')).toEqual({ etat: 'indisponible' });
  expect(journal).toHaveBeenCalledWith(DEBUT, expect.any(Error));
});

test('indisponible si l’API ne répond pas en trois secondes', { timeout: 10_000 }, async () => {
  await api(() => {});
  const debut = performance.now();

  expect(await lireBureau('fr')).toEqual({ etat: 'indisponible' });
  expect(performance.now() - debut).toBeGreaterThan(2900);
  expect(journal).toHaveBeenCalledWith(DEBUT, expect.objectContaining({ name: 'TimeoutError' }));
});

test('le schéma généré respecte le contrat', () => {
  const contrat = (bureau: Bureau): Attendu => bureau;
  const retour = (attendu: Attendu): Bureau => attendu;

  expect(retour(contrat(BUREAU))).toEqual(BUREAU);
});
