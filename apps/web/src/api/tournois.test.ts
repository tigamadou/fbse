import { createServer, type RequestListener, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, beforeEach, expect, expectTypeOf, test, vi, type MockInstance } from 'vitest';
import type { Langue } from '@/i18n/langues';
import type { paths } from './schema';
import {
  lireAnnuaireTournois,
  type AnnuaireTournois,
  type CriteresTournois,
  type LigneTournoi,
  type StatutTournoi,
} from './tournois';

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

const demande = (chemin: string) => new URL(chemin, 'http://api');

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

const VIDE: AnnuaireTournois = {
  base: 0,
  total: 0,
  page: 1,
  par_page: 20,
  tournois: [],
  filtres: { jeux: [], departements: [], lieu: null, communaute: null },
};

test('sans critère, seule la langue est demandée', async () => {
  const chemins = await api(json(200, VIDE));

  expect(await lireAnnuaireTournois({}, 'en')).toEqual({ etat: 'ok', annuaire: VIDE });
  expect(chemins).toEqual(['/api/v1/tournois?langue=en']);
});

test('plusieurs jeux répètent le paramètre', async () => {
  const chemins = await api(json(200, VIDE));

  await lireAnnuaireTournois({ jeu: ['tk8', 'sf6'] }, 'fr');

  expect(demande(chemins[0]!).searchParams.getAll('jeu')).toEqual(['tk8', 'sf6']);
});

test('tous les critères partent tels quels', async () => {
  const chemins = await api(json(200, VIDE));
  const criteres: CriteresTournois = {
    q: 'été & co',
    jeu: ['tk8'],
    statut: 'annule',
    label: 'communautaire',
    categorie: 'feminin',
    departement: 'en-ligne',
    periode: '30-jours',
    lieu: 'salle',
    communaute: 'club',
    tri: 'participants',
    sens: 'desc',
    page: 3,
  };

  await lireAnnuaireTournois(criteres, 'fr');

  const { pathname, searchParams } = demande(chemins[0]!);
  expect(pathname).toBe('/api/v1/tournois');
  expect(Object.fromEntries(searchParams)).toEqual({ ...criteres, jeu: 'tk8', page: '3', langue: 'fr' });
});

test('aucune valeur absente ni liste vide n’est envoyée', async () => {
  const chemins = await api(json(200, VIDE));

  await lireAnnuaireTournois({ q: undefined, jeu: [], page: undefined }, 'fr');

  expect(chemins).toEqual(['/api/v1/tournois?langue=fr']);
});

const ligne = (cause: string | number) => ['Tournois indisponibles : /api/v1/tournois :', cause];

test.each([500, 404])('statut %i : indisponible, la cause écrite sans la recherche', async (code) => {
  await api(json(code, {}));

  expect(await lireAnnuaireTournois({ q: 'secret' }, 'fr')).toEqual({ etat: 'indisponible' });
  expect(journal).toHaveBeenCalledExactlyOnceWith(`${ligne('')[0]} statut ${code}`);
});

test.each<[string, RequestListener]>([
  ['200 vide', (_, reponse) => reponse.writeHead(200, { 'Content-Length': '0' }).end()],
  ['200 en HTML', (_, reponse) => reponse.writeHead(200, { 'Content-Type': 'text/html' }).end('<html></html>')],
])('%s : indisponible', async (_, reponse) => {
  await api(reponse);

  expect(await lireAnnuaireTournois({}, 'fr')).toEqual({ etat: 'indisponible' });
  expect(journal.mock.calls[0]![0]).toContain(ligne('')[0]);
});

test('API injoignable : indisponible', async () => {
  vi.stubEnv('API_URL', 'http://127.0.0.1:1');

  expect(await lireAnnuaireTournois({ q: 'secret' }, 'fr')).toEqual({ etat: 'indisponible' });
  expect(journal.mock.calls[0]![0]).toBe(ligne('')[0]);
});

test('aucune réponse : indisponible au bout du délai', { timeout: 10_000 }, async () => {
  await api(() => {});
  const debut = Date.now();

  expect(await lireAnnuaireTournois({}, 'fr')).toEqual({ etat: 'indisponible' });
  expect(Date.now() - debut).toBeGreaterThanOrEqual(2900);
  expect(journal.mock.calls[0]![0]).toBe(ligne('')[0]);
});

// Preuve par le typage, vérifiée par « make typecheck » : le contrat et le schéma s'équivalent, dans les deux sens
type Servie = paths['/api/v1/tournois']['get']['responses'][200]['content']['application/json'];
type Demandee = NonNullable<paths['/api/v1/tournois']['get']['parameters']['query']>;
type Envoyee = Omit<CriteresTournois, 'page'> & { page?: string; langue?: Langue };

test('les types sont ceux du schéma', () => {
  const lue = (servie: Servie): AnnuaireTournois => servie;
  const ecrite = (annuaire: AnnuaireTournois): Servie => annuaire;
  const demandee = (criteres: Envoyee): Demandee => criteres;

  // Le schéma ne restreint pas les valeurs : dans l’autre sens, seuls les noms se comparent
  expectTypeOf<keyof Demandee>().toEqualTypeOf<keyof Envoyee>();
  expect([lue, ecrite, demandee]).toHaveLength(3);
});

const complete = {
  slug: 'open-fictif',
  nom: 'Open fictif',
  langue: 'fr',
  debut: '2099-10-10',
  fin: '2099-10-12',
  statut: 'a-venir',
  label: 'homologue',
  categorie: 'open',
  jeux: [{ slug: 'jeu-fictif', nom: 'Jeu fictif', code: 'JF' }],
  format: { participants: 'teams', titulaires: 5 },
  en_ligne: false,
  lieu: 'Salle fictive, Cotonou',
  departement: { cle: 'littoral', nom: 'Littoral' },
  inscrits: 96,
  places: 128,
  ouverture: '2099-09-01',
} satisfies LigneTournoi;

test('le contrat accepte une ligne complète et une ligne aux champs absents', () => {
  const absente = {
    ...complete,
    format: null,
    departement: null,
    places: null,
    ouverture: null,
  } satisfies LigneTournoi;
  const annuaire = {
    base: 2,
    total: 2,
    page: 1,
    par_page: 20,
    tournois: [complete, absente],
    filtres: { jeux: complete.jeux, departements: [complete.departement], lieu: null, communaute: null },
  } satisfies AnnuaireTournois;

  expect(annuaire.tournois).toHaveLength(2);
});

test('un tournoi n’a pas de statut « inscriptions ouvertes »', () => {
  // @ts-expect-error : le contrat ne connaît que quatre statuts
  const statut: StatutTournoi = 'inscriptions-ouvertes';

  expect(statut).toBeTruthy();
});
