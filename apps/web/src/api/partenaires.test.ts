import { createServer, type RequestListener, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { ImageServie } from './images';
import { lirePartenaires, type Partenaires } from './partenaires';

/** Contrat du § 16 : le schéma généré doit s'y conformer (vérifié par `make typecheck`). */
type Langue = 'fr' | 'en';
type Attendu = {
  niveaux: {
    cle: 'institutions' | 'federations' | 'officiels' | 'locaux';
    partenaires: { nom: string; description: string; langue: Langue; lien: string; image: ImageServie | null }[];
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

const partenaire = (nom: string) => ({ nom, description: '', langue: 'fr' as const, lien: '', image: null });
// Ni l'ordre alphabétique ni celui de la spec : le site ne doit rien retrier
const PARTENAIRES: Partenaires = {
  niveaux: [
    { cle: 'locaux', partenaires: [partenaire('Zèbre (démo)'), partenaire('Abeille (démo)')] },
    { cle: 'institutions', partenaires: [partenaire('Mairie (démo)')] },
  ],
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

const DEBUT = 'Partenaires indisponibles : /api/v1/partenaires :';

test('lirePartenaires demande la langue', async () => {
  const chemins = await api(json(200, PARTENAIRES));

  await lirePartenaires('en');

  expect(chemins).toEqual(['/api/v1/partenaires?langue=en']);
});

test('rend les niveaux dans l’ordre reçu', async () => {
  await api(json(200, PARTENAIRES));

  expect(await lirePartenaires('fr')).toEqual({ etat: 'ok', partenaires: PARTENAIRES });
  expect(journal).not.toHaveBeenCalled();
});

test('indisponible pour une réponse 500, et le statut est écrit', async () => {
  await api(json(500, { detail: 'erreur' }));

  expect(await lirePartenaires('fr')).toEqual({ etat: 'indisponible' });
  expect(journal).toHaveBeenCalledWith(`${DEBUT} statut 500`);
});

test('indisponible pour une réponse 200 en HTML', async () => {
  await api((_, reponse) => reponse.writeHead(200, { 'Content-Type': 'text/html' }).end('<h1>Bad Gateway</h1>'));

  expect(await lirePartenaires('fr')).toEqual({ etat: 'indisponible' });
  expect(journal).toHaveBeenCalledWith(DEBUT, expect.any(Error));
});

test('indisponible si l’API est injoignable', async () => {
  vi.stubEnv('API_URL', 'http://127.0.0.1:1');

  expect(await lirePartenaires('fr')).toEqual({ etat: 'indisponible' });
  expect(journal).toHaveBeenCalledWith(DEBUT, expect.any(Error));
});

test('indisponible si l’API ne répond pas en trois secondes', { timeout: 10_000 }, async () => {
  await api(() => {});
  const debut = performance.now();

  expect(await lirePartenaires('fr')).toEqual({ etat: 'indisponible' });
  expect(performance.now() - debut).toBeGreaterThan(2900);
  expect(journal).toHaveBeenCalledWith(DEBUT, expect.objectContaining({ name: 'TimeoutError' }));
});

test('le schéma généré respecte le contrat', () => {
  const contrat = (partenaires: Partenaires): Attendu => partenaires;
  const retour = (attendu: Attendu): Partenaires => attendu;

  expect(retour(contrat(PARTENAIRES))).toEqual(PARTENAIRES);
});
