import { createServer, type RequestListener, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, beforeEach, expect, test, vi, type MockInstance } from 'vitest';
import { lireFicheJeu, type FicheJeu } from './fiche-jeu';
import type { paths } from './schema';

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

const FICHE: FicheJeu = {
  slug: 'tekken-8',
  nom: 'Tekken 8',
  code: 'TK8',
  actif: true,
  editeur: 'Bandai Namco',
  genre: 'Combat',
  presentation: 'Jeu de combat.',
  langue: 'fr',
  format: '1v1',
  plateformes: ['PS5'],
  pegi: 12,
  logo: null,
  banniere: null,
  image: null,
  reglement: null,
  lien: { prefixe: 'g', code: 'tk8' },
  chiffres: { tournois: 5, joueurs: 14, teams: 3, communautes: 2 },
  a_venir: [
    {
      slug: 'open',
      nom: 'Open',
      langue: 'fr',
      debut: '2026-10-10',
      fin: '2026-10-10',
      lieu: 'Cotonou',
      statut: 'a-venir',
    },
  ],
  passes: [{ slug: 'coupe', nom: 'Coupe', langue: 'fr', debut: '2026-01-10', fin: '2026-01-11' }],
  communautes: [{ slug: 'tekken-parakou', nom: 'Tekken Parakou', membres: 12 }],
  teams: [{ slug: 'cotonou-titans', nom: 'Cotonou Titans', tag: 'CTN', logo: null, ville: 'Cotonou', membres: 8 }],
};
const CHEMIN = '/api/v1/jeux/tekken-8';

test('lireFicheJeu demande la fiche dans la langue voulue', async () => {
  const chemins = await api(json(200, FICHE));

  await lireFicheJeu('tekken-8', 'en');

  expect(chemins).toEqual([`${CHEMIN}?langue=en`]);
});

test('lireFicheJeu rend la fiche, sans rien journaliser', async () => {
  await api(json(200, FICHE));

  expect(await lireFicheJeu('tekken-8', 'fr')).toEqual({ etat: 'ok', jeu: FICHE });
  expect(journal).not.toHaveBeenCalled();
});

test('un 404 donne « introuvable », sans rien journaliser', async () => {
  await api(json(404, { detail: 'introuvable' }));

  expect(await lireFicheJeu('tekken-8', 'fr')).toEqual({ etat: 'introuvable' });
  expect(journal).not.toHaveBeenCalled();
});

test.each([
  ['..', '..'],
  ['é', 'é'],
  ['a/b', 'a/b'],
  ['201 caractères', 'a'.repeat(201)],
])("lireFicheJeu n'appelle pas l'API pour un slug mal formé (%s)", async (_nom, slug) => {
  const chemins = await api(json(200, FICHE));

  expect(await lireFicheJeu(slug, 'fr')).toEqual({ etat: 'introuvable' });
  expect(chemins).toEqual([]);
});

test('une réponse 500 donne « indisponible » et sa cause est écrite', async () => {
  await api(json(500, { detail: 'panne' }));

  expect(await lireFicheJeu('tekken-8', 'fr')).toEqual({ etat: 'indisponible' });
  expect(journal.mock.calls).toEqual([[`Jeux indisponibles : ${CHEMIN} : statut 500`]]);
});

test.each([
  ['vide', (_: unknown, r: Parameters<RequestListener>[1]) => r.writeHead(200).end()],
  [
    'en HTML',
    (_: unknown, r: Parameters<RequestListener>[1]) =>
      r.writeHead(200, { 'Content-Type': 'text/html' }).end('<h1>Bad Gateway</h1>'),
  ],
])('un 200 %s donne « indisponible »', async (_nom, reponse) => {
  await api(reponse);

  expect(await lireFicheJeu('tekken-8', 'fr')).toEqual({ etat: 'indisponible' });
  expect(journal.mock.calls[0]![0]).toContain(`Jeux indisponibles : ${CHEMIN} :`);
});

test('API injoignable : « indisponible »', async () => {
  vi.stubEnv('API_URL', 'http://127.0.0.1:1');

  expect(await lireFicheJeu('tekken-8', 'fr')).toEqual({ etat: 'indisponible' });
  expect(journal.mock.calls).toEqual([[`Jeux indisponibles : ${CHEMIN} :`, expect.any(Error)]]);
});

test('pas de réponse en trois secondes : « indisponible »', { timeout: 10_000 }, async () => {
  await api(() => {});
  const debut = performance.now();

  expect(await lireFicheJeu('tekken-8', 'fr')).toEqual({ etat: 'indisponible' });
  expect(performance.now() - debut).toBeGreaterThan(2900);
});

test('le schéma généré respecte le contrat de la fiche', () => {
  type Servie = paths['/api/v1/jeux/{slug}']['get']['responses'][200]['content']['application/json'];
  // Vérifié par « make typecheck », dans les deux sens
  const lue = (servie: Servie): FicheJeu => servie;
  const ecrite = (fiche: FicheJeu): Servie => fiche;

  expect(ecrite(lue(FICHE))).toBe(FICHE);
});
