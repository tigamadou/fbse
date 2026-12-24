import { createServer, type RequestListener, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, beforeEach, expect, test, vi, type MockInstance } from 'vitest';
import { lirePresentation, type Presentation } from './presentation';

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

/** Lignes écrites côté serveur, sans les laisser dans la sortie des tests. */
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

// Le contrat du § 16 de la spec, écrit à la main
type Contrat = {
  dates: { mois: string; titre: string; texte: string; langue: 'fr' | 'en' }[];
  chiffres: { cle: 'joueurs' | 'teams' | 'tournois' | 'departements' | 'lieux'; valeur: number }[];
  ligues: {
    departement: string;
    etat: 'active' | 'en-creation';
    responsable: string;
    role: 'president' | 'correspondant' | '';
  }[];
};

const PRESENTATION: Contrat = {
  dates: [{ mois: '2024-05', titre: 'Fondation', texte: 'Assemblée constitutive.', langue: 'fr' }],
  chiffres: [{ cle: 'teams', valeur: 386 }],
  ligues: [{ departement: 'Ouémé', etat: 'active', responsable: 'E. Gbaguidi', role: 'president' }],
};

test('demande la présentation dans la langue', async () => {
  const chemins = await api(json(200, PRESENTATION));

  await lirePresentation('en');

  expect(chemins).toEqual(['/api/v1/federation?langue=en']);
});

test('rend la présentation', async () => {
  await api(json(200, PRESENTATION));

  expect(await lirePresentation('fr')).toEqual({ etat: 'ok', presentation: PRESENTATION });
  expect(journal).not.toHaveBeenCalled();
});

const PREFIXE = 'Présentation indisponible : /api/v1/federation :';

test.each<[string, RequestListener | undefined]>([
  ['une erreur 500', json(500, {})],
  ['une page HTML en 200', (_, reponse) => reponse.writeHead(200, { 'Content-Type': 'text/html' }).end('<h1>x</h1>')],
  ['une API injoignable', undefined],
  ['aucune réponse', () => {}],
])(
  'est indisponible après %s',
  async (_, reponse) => {
    if (reponse) await api(reponse);
    else vi.stubEnv('API_URL', 'http://127.0.0.1:1');

    expect(await lirePresentation('fr')).toEqual({ etat: 'indisponible' });
    expect(journal).toHaveBeenCalledTimes(1);
    expect(String(journal.mock.calls[0]![0])).toMatch(new RegExp(`^${PREFIXE}`));
  },
  10_000,
);

test('le schéma généré respecte le contrat', () => {
  // Les affectations dans les deux sens sont vérifiées par « make typecheck »
  const servie: Presentation = PRESENTATION;
  const contrat: Contrat = servie;

  expect(contrat).toBe(PRESENTATION);
});
