import { createServer, type RequestListener, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, beforeEach, describe, expect, test, vi, type MockInstance } from 'vitest';
import {
  type AnnuaireCommunautes,
  type FicheCommunaute,
  type LigneCommunaute,
  lireAnnuaireCommunautes,
  lireFicheCommunaute,
  type TypeCommunaute,
} from './communautes';
import type { paths } from './schema';

let serveur: Server | undefined;

/** Lance une fausse API et rend la liste des adresses qu'on lui demande. */
async function api(reponse: RequestListener): Promise<URL[]> {
  const demandes: URL[] = [];
  serveur = createServer((requete, sortie) => {
    demandes.push(new URL(requete.url!, 'http://api'));
    reponse(requete, sortie);
  });
  await new Promise<void>((pret) => serveur!.listen(0, '127.0.0.1', pret));
  vi.stubEnv('API_URL', `http://127.0.0.1:${(serveur.address() as AddressInfo).port}`);
  return demandes;
}

const repondre =
  (code: number, corps: string, type = 'application/json'): RequestListener =>
  (_, sortie) =>
    sortie.writeHead(code, { 'Content-Type': type }).end(corps);
const json = (code: number, corps: unknown) => repondre(code, JSON.stringify(corps));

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

const ANNUAIRE: AnnuaireCommunautes = {
  base: 0,
  total: 0,
  page: 1,
  par_page: 12,
  membres: 0,
  departements: 0,
  communautes: [],
  filtres: { jeux: [], villes: [], departements: [] },
};

const FICHE: FicheCommunaute = {
  slug: 'alpha',
  nom: 'Alpha',
  sigle: 'ALP',
  jeux: [],
  ville: null,
  departement: null,
  type: 'joueurs',
  membres: 0,
  lien: { prefixe: 'k', code: 'alp' },
  image: null,
  presentation: '',
  langue: 'fr',
  creation: null,
  lieu: null,
  liens: [],
  tournois: { nombre: 0, a_venir: [], passes: [] },
  similaires: [],
};

describe('annuaire', () => {
  test('sans critère, demande l’annuaire nu', async () => {
    const demandes = await api(json(200, ANNUAIRE));

    await expect(lireAnnuaireCommunautes({})).resolves.toEqual({ etat: 'ok', annuaire: ANNUAIRE });
    expect(demandes.map(({ pathname, search }) => pathname + search)).toEqual(['/api/v1/communautes']);
    expect(journal).not.toHaveBeenCalled();
  });

  test('envoie chaque critère, page en texte, aucun critère absent', async () => {
    const demandes = await api(json(200, ANNUAIRE));
    const criteres = {
      q: 'tkc',
      jeu: 'tekken-8',
      ville: 'Sèmè Kpodji',
      departement: 'littoral',
      type: 'feminine',
      tri: 'nom',
    } as const;

    await lireAnnuaireCommunautes({ ...criteres, page: 2 });
    await lireAnnuaireCommunautes({ q: 'x', jeu: undefined, page: undefined });

    expect(demandes.map(({ searchParams }) => Object.fromEntries(searchParams))).toEqual([
      { ...criteres, page: '2' },
      { q: 'x' },
    ]);
  });

  test.each<[string, RequestListener]>([
    ['500', json(500, {})],
    ['200 vide', repondre(200, '')],
    ['200 en HTML', repondre(200, '<p>erreur</p>', 'text/html')],
  ])('%s : indisponible, journalisé sans la recherche', async (_, reponse) => {
    await api(reponse);

    await expect(lireAnnuaireCommunautes({ q: 'secret-saisi' })).resolves.toEqual({ etat: 'indisponible' });
    expect(journal).toHaveBeenCalledOnce();
    expect(String(journal.mock.calls[0]![0])).toMatch(/^Communautés indisponibles : \/api\/v1\/communautes :/);
    expect(String(journal.mock.calls[0]!.join(' '))).not.toContain('secret-saisi');
  });

  test('API injoignable : indisponible', async () => {
    vi.stubEnv('API_URL', 'http://127.0.0.1:1');

    await expect(lireAnnuaireCommunautes({ q: 'secret-saisi' })).resolves.toEqual({ etat: 'indisponible' });
    expect(journal).toHaveBeenCalledOnce();
    expect(String(journal.mock.calls[0]!.join(' '))).not.toContain('secret-saisi');
  });

  test('réponse de plus de 3 s : indisponible', { timeout: 10_000 }, async () => {
    await api(() => {});

    await expect(lireAnnuaireCommunautes({})).resolves.toEqual({ etat: 'indisponible' });
    expect(journal).toHaveBeenCalledOnce();
  });
});

describe('fiche', () => {
  test('demande la fiche dans la langue voulue', async () => {
    const demandes = await api(json(200, FICHE));

    await expect(lireFicheCommunaute('x', 'en')).resolves.toEqual({ etat: 'ok', communaute: FICHE });
    expect(demandes.map(({ pathname, search }) => pathname + search)).toEqual(['/api/v1/communautes/x?langue=en']);
    expect(journal).not.toHaveBeenCalled();
  });

  test('404 : introuvable, rien de journalisé', async () => {
    await api(json(404, { detail: 'absente' }));

    await expect(lireFicheCommunaute('alpha', 'fr')).resolves.toEqual({ etat: 'introuvable' });
    expect(journal).not.toHaveBeenCalled();
  });

  test.each(['..', 'é', 'a/b', '', 'a'.repeat(201)])('« %s » : introuvable sans aucune demande', async (slug) => {
    const demandes = await api(json(200, FICHE));

    await expect(lireFicheCommunaute(slug, 'fr')).resolves.toEqual({ etat: 'introuvable' });
    expect(demandes).toEqual([]);
  });

  test.each<[string, RequestListener]>([
    ['500', json(500, {})],
    ['200 vide', repondre(200, '')],
    ['200 en HTML', repondre(200, '<p>erreur</p>', 'text/html')],
  ])('%s : indisponible, une ligne journalisée', async (_, reponse) => {
    await api(reponse);

    await expect(lireFicheCommunaute('alpha', 'fr')).resolves.toEqual({ etat: 'indisponible' });
    expect(journal).toHaveBeenCalledOnce();
    expect(String(journal.mock.calls[0]![0])).toMatch(/^Communautés indisponibles : \/api\/v1\/communautes\/alpha :/);
  });

  test('API injoignable : indisponible', async () => {
    vi.stubEnv('API_URL', 'http://127.0.0.1:1');

    await expect(lireFicheCommunaute('alpha', 'fr')).resolves.toEqual({ etat: 'indisponible' });
    expect(journal).toHaveBeenCalledOnce();
  });

  test('réponse de plus de 3 s : indisponible', { timeout: 10_000 }, async () => {
    await api(() => {});

    await expect(lireFicheCommunaute('alpha', 'fr')).resolves.toEqual({ etat: 'indisponible' });
    expect(journal).toHaveBeenCalledOnce();
  });
});

type Annuaire = paths['/api/v1/communautes']['get']['responses']['200']['content']['application/json'];
type Fiche = paths['/api/v1/communautes/{slug}']['get']['responses']['200']['content']['application/json'];

test('les types correspondent au schéma', () => {
  // La preuve se lit à « make typecheck » : chaque type s'affecte dans les deux sens, sans « as »
  const annuaire = (ecrit: AnnuaireCommunautes, servi: Annuaire): [Annuaire, AnnuaireCommunautes] => [ecrit, servi];
  const fiche = (ecrit: FicheCommunaute, servie: Fiche): [Fiche, FicheCommunaute] => [ecrit, servie];
  const ligne = (
    ecrite: LigneCommunaute,
    servie: Annuaire['communautes'][number],
  ): [Annuaire['communautes'][number], LigneCommunaute] => [ecrite, servie];
  const type = (ecrit: TypeCommunaute, servi: Fiche['type']): [Fiche['type'], TypeCommunaute] => [ecrit, servi];

  expect([annuaire, fiche, ligne, type]).toHaveLength(4);
});
