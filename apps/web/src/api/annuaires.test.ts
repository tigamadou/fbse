import { createServer, type RequestListener, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, beforeEach, expect, test, vi, type MockInstance } from 'vitest';
import type { paths } from './schema';
import {
  lireAnnuaireJoueurs,
  lireAnnuaireTeams,
  type AnnuaireJoueurs,
  type AnnuaireTeams,
  type CriteresJoueurs,
  type CriteresTeams,
} from './annuaires';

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

const JOUEURS: AnnuaireJoueurs = {
  base: 0,
  total: 0,
  page: 1,
  par_page: 20,
  joueurs: [],
  lettres: [],
  filtres: { jeux: [], departements: [], teams: [] },
};
const TEAMS: AnnuaireTeams = {
  base: 0,
  total: 0,
  page: 1,
  par_page: 12,
  teams: [],
  filtres: { jeux: [], villes: [], departements: [] },
};

const LECTURES = [
  {
    nom: 'lireAnnuaireJoueurs',
    chemin: '/api/v1/joueurs',
    libelle: 'Joueurs',
    lire: lireAnnuaireJoueurs,
    corps: JOUEURS,
  },
  { nom: 'lireAnnuaireTeams', chemin: '/api/v1/teams', libelle: 'Teams', lire: lireAnnuaireTeams, corps: TEAMS },
] as const;

test.each(LECTURES)('$nom sans critère demande $chemin, rien de plus', async ({ chemin, lire, corps }) => {
  const chemins = await api(json(200, corps));

  await lire({});

  expect(chemins).toEqual([chemin]);
});

test('lireAnnuaireJoueurs transmet tous les critères', async () => {
  const chemins = await api(json(200, JOUEURS));

  await lireAnnuaireJoueurs({
    q: 'sè na',
    jeu: 'tekken-8',
    departement: 'littoral',
    team: 'cotonou-titans',
    lettre: 'K',
    sens: 'desc',
    page: 3,
  });

  const demande = new URL(chemins[0]!, 'http://api');
  expect(demande.pathname).toBe('/api/v1/joueurs');
  expect(Object.fromEntries(demande.searchParams)).toEqual({
    q: 'sè na',
    jeu: 'tekken-8',
    departement: 'littoral',
    team: 'cotonou-titans',
    lettre: 'K',
    sens: 'desc',
    page: '3',
  });
});

test('lireAnnuaireTeams transmet tous les critères', async () => {
  const chemins = await api(json(200, TEAMS));

  await lireAnnuaireTeams({
    q: 'ctn',
    jeu: 'tekken-8',
    ville: 'Abomey Calavi',
    departement: 'atlantique',
    club: 'non-affilie',
    tri: 'anciennete',
    sens: 'desc',
    page: 2,
  });

  const demande = new URL(chemins[0]!, 'http://api');
  expect(demande.pathname).toBe('/api/v1/teams');
  expect(Object.fromEntries(demande.searchParams)).toEqual({
    q: 'ctn',
    jeu: 'tekken-8',
    ville: 'Abomey Calavi',
    departement: 'atlantique',
    club: 'non-affilie',
    tri: 'anciennete',
    sens: 'desc',
    page: '2',
  });
});

test('la lettre « # » est demandée encodée, et un critère absent n’est pas envoyé', async () => {
  const chemins = await api(json(200, JOUEURS));

  await lireAnnuaireJoueurs({ lettre: '#', q: undefined, page: undefined });

  expect(chemins).toEqual(['/api/v1/joueurs?lettre=%23']);
});

test.each(LECTURES)('$nom rend l’annuaire, sans rien journaliser', async ({ lire, corps }) => {
  await api(json(200, corps));

  expect(await lire({})).toEqual({ etat: 'ok', annuaire: corps });
  expect(journal).not.toHaveBeenCalled();
});

test.each(LECTURES)(
  '$nom : une réponse 500 ou 404 donne « indisponible », sans la recherche au journal',
  async ({ chemin, libelle, lire }) => {
    let statut = 500;
    await api((requete, sortie) => json(statut, { detail: 'panne' })(requete, sortie));

    expect(await lire({ q: 'secret' })).toEqual({ etat: 'indisponible' });
    statut = 404;
    expect(await lire({ q: 'secret' })).toEqual({ etat: 'indisponible' });

    expect(journal.mock.calls).toEqual([
      [`${libelle} indisponibles : ${chemin} : statut 500`],
      [`${libelle} indisponibles : ${chemin} : statut 404`],
    ]);
  },
);

test.each([
  ['un 200 vide', (_: unknown, r: Parameters<RequestListener>[1]) => void r.writeHead(200).end()],
  [
    'un 200 en HTML',
    (_: unknown, r: Parameters<RequestListener>[1]) =>
      void r.writeHead(200, { 'Content-Type': 'text/html' }).end('<h1>Bad Gateway</h1>'),
  ],
])('%s donne « indisponible »', async (_nom, reponse) => {
  await api(reponse);

  expect(await lireAnnuaireJoueurs({})).toEqual({ etat: 'indisponible' });
  expect(await lireAnnuaireTeams({})).toEqual({ etat: 'indisponible' });
  expect(journal).toHaveBeenCalledTimes(2);
});

test.each(LECTURES)(
  '$nom : API injoignable, « indisponible », sans la recherche',
  async ({ chemin, libelle, lire }) => {
    vi.stubEnv('API_URL', 'http://127.0.0.1:1');

    expect(await lire({ q: 'secret' })).toEqual({ etat: 'indisponible' });
    expect(journal.mock.calls).toEqual([[`${libelle} indisponibles : ${chemin} :`, expect.any(Error)]]);
    expect(String((journal.mock.calls[0]![1] as Error).cause)).not.toContain('secret');
  },
);

test.each(LECTURES)(
  '$nom : pas de réponse en trois secondes, « indisponible »',
  { timeout: 10_000 },
  async ({ lire }) => {
    await api(() => {});
    const debut = performance.now();

    expect(await lire({})).toEqual({ etat: 'indisponible' });
    expect(performance.now() - debut).toBeGreaterThan(2900);
  },
);

test('le schéma généré respecte les contrats', () => {
  type Joueurs = paths['/api/v1/joueurs']['get'];
  type Teams = paths['/api/v1/teams']['get'];
  type ServisJoueurs = Joueurs['responses'][200]['content']['application/json'];
  type ServiesTeams = Teams['responses'][200]['content']['application/json'];
  // Vérifié par « make typecheck », dans les deux sens : un schéma qui s'écarte ne compile plus
  // « tournois » manque aux lignes tant que les annuaires ne le montrent pas : le sens « écrit » vise les types servis
  // sans lui
  type JoueursEcrits = Omit<ServisJoueurs, 'joueurs'> & {
    joueurs: Omit<ServisJoueurs['joueurs'][number], 'tournois'>[];
  };
  type TeamsEcrites = Omit<ServiesTeams, 'teams'> & { teams: Omit<ServiesTeams['teams'][number], 'tournois'>[] };
  const joueursLus = (servis: ServisJoueurs): AnnuaireJoueurs => servis;
  const joueursEcrits = (annuaire: AnnuaireJoueurs): JoueursEcrits => annuaire;
  const teamsLues = (servies: ServiesTeams): AnnuaireTeams => servies;
  const teamsEcrites = (annuaire: AnnuaireTeams): TeamsEcrites => annuaire;
  const requeteJoueurs = ({ page, ...c }: CriteresJoueurs): Joueurs['parameters']['query'] => ({
    ...c,
    page: page ? String(page) : undefined,
  });
  const requeteTeams = ({ page, ...c }: CriteresTeams): Teams['parameters']['query'] => ({
    ...c,
    page: page ? String(page) : undefined,
  });

  const joueursServis = { ...JOUEURS, joueurs: [] };
  const teamsServies = { ...TEAMS, teams: [] };

  expect(joueursEcrits(joueursLus(joueursServis))).toBe(joueursServis);
  expect(teamsEcrites(teamsLues(teamsServies))).toBe(teamsServies);
  expect(requeteJoueurs({ page: 2 })).toEqual({ page: '2' });
  expect(requeteTeams({})).toEqual({ page: undefined });
});
