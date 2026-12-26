import { createServer, type RequestListener, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, beforeEach, expect, test, vi, type MockInstance } from 'vitest';
import type { paths } from './schema';
import { lireSelection, lireSelections, type Selection, type Selections } from './selections';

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

const LISTE: Selections = { jeux: [{ nom: 'Tekken 8', code: 'TK8' }], selections: [], palmares: [], echeances: [] };
const FICHE: Selection = {
  slug: 'tekken-8-open',
  jeu: { nom: 'Tekken 8', code: 'TK8' },
  categorie: 'open',
  saison: '2026–2027',
  joueurs: 0,
  image: null,
  prochaine: null,
  effectif: [],
  staff: [],
  echeances: [],
  palmares: [],
  methode: null,
  lien: { prefixe: 's', code: 'tk8' },
};

const CHEMIN = '/api/v1/selections';

test('lireSelections transmet les filtres et la langue', async () => {
  const chemins = await api(json(200, LISTE));

  await lireSelections({ jeu: 'TK8', categorie: 'open' }, 'en');

  const demande = new URL(chemins[0]!, 'http://api');
  expect(demande.pathname).toBe(CHEMIN);
  expect(Object.fromEntries(demande.searchParams)).toEqual({ jeu: 'TK8', categorie: 'open', langue: 'en' });
});

test("lireSelections n'envoie pas les filtres absents", async () => {
  const chemins = await api(json(200, LISTE));

  await lireSelections({ jeu: undefined, categorie: undefined }, 'fr');

  expect(chemins).toEqual([`${CHEMIN}?langue=fr`]);
});

test('lireSelections rend la liste, sans rien journaliser', async () => {
  await api(json(200, LISTE));

  expect(await lireSelections({}, 'fr')).toEqual({ etat: 'ok', selections: LISTE });
  expect(journal).not.toHaveBeenCalled();
});

test('une réponse 500 donne « indisponible », et le journal ne contient pas les filtres', async () => {
  await api(json(500, { detail: 'panne' }));

  expect(await lireSelections({ jeu: 'secret' }, 'fr')).toEqual({ etat: 'indisponible' });
  expect(journal.mock.calls).toEqual([[`Sélections indisponibles : ${CHEMIN} : statut 500`]]);
});

test('un 200 en HTML donne « indisponible »', async () => {
  await api((_, r) => r.writeHead(200, { 'Content-Type': 'text/html' }).end('<h1>Bad Gateway</h1>'));

  expect(await lireSelections({ jeu: 'secret' }, 'fr')).toEqual({ etat: 'indisponible' });
  expect(journal.mock.calls).toEqual([[`Sélections indisponibles : ${CHEMIN} :`, expect.any(Error)]]);
});

test('API injoignable : « indisponible », sans les filtres', async () => {
  vi.stubEnv('API_URL', 'http://127.0.0.1:1');

  expect(await lireSelections({ jeu: 'secret' }, 'fr')).toEqual({ etat: 'indisponible' });
  expect(journal.mock.calls).toEqual([[`Sélections indisponibles : ${CHEMIN} :`, expect.any(Error)]]);
  expect(String((journal.mock.calls[0]![1] as Error).cause)).not.toContain('secret');
});

test('pas de réponse en trois secondes : « indisponible »', { timeout: 10_000 }, async () => {
  await api(() => {});
  const debut = performance.now();

  expect(await lireSelections({}, 'fr')).toEqual({ etat: 'indisponible' });
  expect(performance.now() - debut).toBeGreaterThan(2900);
});

test('lireSelection rend la fiche', async () => {
  const chemins = await api(json(200, FICHE));

  expect(await lireSelection('tekken-8-open', 'fr')).toEqual({ etat: 'ok', selection: FICHE });
  expect(chemins).toEqual([`${CHEMIN}/tekken-8-open?langue=fr`]);
});

test.each([
  [404, 'introuvable'],
  [410, 'supprime'],
])('lireSelection : une réponse %i donne « %s », sans rien journaliser', async (code, etat) => {
  await api(json(code, { detail: etat }));

  expect(await lireSelection('tekken-8-open', 'fr')).toEqual({ etat });
  expect(journal).not.toHaveBeenCalled();
});

test('lireSelection : une réponse 500 donne « indisponible » et sa cause est écrite', async () => {
  await api(json(500, { detail: 'panne' }));

  expect(await lireSelection('tekken-8-open', 'fr')).toEqual({ etat: 'indisponible' });
  expect(journal.mock.calls).toEqual([[`Sélections indisponibles : ${CHEMIN}/tekken-8-open : statut 500`]]);
});

test('lireSelection : API injoignable, « indisponible »', async () => {
  vi.stubEnv('API_URL', 'http://127.0.0.1:1');

  expect(await lireSelection('tekken-8-open', 'fr')).toEqual({ etat: 'indisponible' });
});

test.each([
  ['..', '..'],
  ['a/b', 'a/b'],
  ['vide', ''],
  ['201 caractères', 'a'.repeat(201)],
])("lireSelection n'appelle pas l'API pour un slug mal formé (%s)", async (_nom, slug) => {
  const chemins = await api(json(200, FICHE));

  expect(await lireSelection(slug, 'fr')).toEqual({ etat: 'introuvable' });
  expect(chemins).toEqual([]);
});

test('le schéma généré respecte les contrats', () => {
  // Les contrats du § 16 de la spec, recopiés
  type Categorie = 'open' | 'feminin' | 'jeunes';
  type Langue = 'fr' | 'en';
  type Image = NonNullable<Selections['selections'][number]['image']>;
  type Echeance = {
    nom: string;
    lieu: string;
    langue: Langue;
    debut: string;
    precision: 'jour' | 'mois';
    type: 'competition' | 'preparation';
    selections: { slug: string; jeu: string; categorie: Categorie }[];
  };
  type Resultat = {
    rang: number;
    competition: string;
    langue: Langue;
    mois: string;
    jeu: string;
    categorie: Categorie;
    joueur: string | null;
  };
  type SelectionResume = {
    slug: string;
    jeu: { nom: string; code: string };
    categorie: Categorie;
    saison: string;
    joueurs: number;
    image: Image | null;
    prochaine: Echeance | null;
  };
  type ContratListe = {
    jeux: { nom: string; code: string }[];
    selections: SelectionResume[];
    palmares: Resultat[];
    echeances: Echeance[];
  };
  type ContratFiche = SelectionResume & {
    effectif: {
      pseudo: string;
      nom: string | null;
      statut: 'titulaire' | 'remplacant';
      capitaine: boolean;
      selections: number | null;
      rang: number | null;
      image: Image | null;
      joueur: string | null;
    }[];
    staff: { nom: string; role: string; langue: Langue }[];
    echeances: Echeance[];
    palmares: Resultat[];
    methode: { accroche: string; etapes: { titre: string; texte: string }[]; langue: Langue } | null;
    lien: { prefixe: string; code: string };
  };
  type Reponse<R extends '/api/v1/selections' | '/api/v1/selections/{slug}'> =
    paths[R]['get']['responses'][200]['content']['application/json'];
  // Vérifié par « make typecheck », dans les deux sens : un schéma qui s'écarte ne compile plus
  const listeDuSchema = (r: Reponse<'/api/v1/selections'>): ContratListe => r;
  const listeDuContrat = (r: ContratListe): Reponse<'/api/v1/selections'> => r;
  const ficheDuSchema = (r: Reponse<'/api/v1/selections/{slug}'>): ContratFiche => r;
  const ficheDuContrat = (r: ContratFiche): Reponse<'/api/v1/selections/{slug}'> => r;

  expect(listeDuContrat(listeDuSchema(LISTE))).toBe(LISTE);
  expect(ficheDuContrat(ficheDuSchema(FICHE))).toBe(FICHE);
});
