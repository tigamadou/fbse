import { createServer, type RequestListener, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { type Calendrier, lireCalendrier, type TournoiCalendrier, tournoisDuJour } from './calendrier';
import type { paths } from './schema';

// Preuve des types, vérifiée par « make typecheck » : le contrat écrit à la main est celui du schéma, dans les deux sens
type Route = paths['/api/v1/calendrier']['get'];
type Servi = Route['responses'][200]['content']['application/json'];
export const lu = (servi: Servi): Calendrier => servi;
export const ecrit = (calendrier: Calendrier): Servi => calendrier;

let serveur: Server;
let demandes: string[];
let reponse: RequestListener;

const servir =
  (statut: number, corps = '', type = 'application/json'): RequestListener =>
  (_, sortie) =>
    sortie.writeHead(statut, { 'Content-Type': type }).end(corps);

beforeEach(async () => {
  demandes = [];
  reponse = servir(200, JSON.stringify(calendrier));
  serveur = createServer((requete, sortie) => {
    demandes.push(requete.url!);
    reponse(requete, sortie);
  });
  await new Promise<void>((pret) => serveur.listen(0, '127.0.0.1', pret));
  vi.stubEnv('API_URL', `http://127.0.0.1:${(serveur.address() as AddressInfo).port}`);
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  serveur.closeAllConnections();
  serveur.close();
});

const tournoi = (slug: string): TournoiCalendrier => ({
  slug,
  nom: `Tournoi ${slug}`,
  langue: 'fr',
  debut: '2026-10-10',
  fin: '2026-10-10',
  statut: 'a-venir',
  jeux: [],
  format: null,
  en_ligne: true,
  lieu: 'En ligne',
});

const calendrier: Calendrier = {
  mois: '2026-10',
  precedent: null,
  suivant: null,
  aujourdhui: '2026-10-06',
  jours: [{ jour: '2026-10-10', tournois: ['b', 'inconnu', 'a'] }],
  tournois: { a: tournoi('a'), b: tournoi('b') },
  filtres: { jeux: [], departements: [] },
};

test('les tournois d’un jour, dans l’ordre reçu, sans les slugs inconnus', () => {
  expect(tournoisDuJour(calendrier, '2026-10-10').map((t) => t.slug)).toEqual(['b', 'a']);
});

test('un jour absent n’a aucun tournoi', () => {
  expect(tournoisDuJour(calendrier, '2026-11-10')).toEqual([]);
});

test('le calendrier ne connaît pas « Inscriptions ouvertes »', () => {
  // @ts-expect-error statut absent du contrat du calendrier
  const refuse: TournoiCalendrier = { ...tournoi('a'), statut: 'inscriptions-ouvertes' };

  expect(refuse.slug).toBe('a');
});

test('sans critère, seule la langue est demandée', async () => {
  const lecture = await lireCalendrier({}, 'fr');

  expect(demandes).toEqual(['/api/v1/calendrier?langue=fr']);
  expect(lecture).toEqual({ etat: 'ok', calendrier });
  expect(console.error).not.toHaveBeenCalled();
});

test('le mois, le jeu et le département sont demandés', async () => {
  await lireCalendrier({ mois: '2026-11', jeu: 'tekken-8', departement: 'littoral' }, 'en');

  expect(demandes).toHaveLength(1);
  const demandee = new URL(demandes[0]!, 'http://api');
  expect(demandee.pathname).toBe('/api/v1/calendrier');
  expect(Object.fromEntries(demandee.searchParams)).toEqual({
    mois: '2026-11',
    jeu: 'tekken-8',
    departement: 'littoral',
    langue: 'en',
  });
});

const echec = async () => {
  const lecture = await lireCalendrier({ departement: 'littoral' }, 'fr');

  expect(lecture).toEqual({ etat: 'indisponible' });
  expect(console.error).toHaveBeenCalledTimes(1);
  const ligne = String(vi.mocked(console.error).mock.calls[0]![0]);
  expect(ligne).toMatch(/^Calendrier indisponible : \/api\/v1\/calendrier :/);
  expect(ligne).not.toContain('littoral');
};

test.each([
  ['404', servir(404)],
  ['500', servir(500)],
  ['200 vide', servir(200)],
  ['HTML', servir(200, '<html>', 'text/html')],
] as const)('réponse %s : indisponible, la cause écrite sans la requête', async (_, rendue) => {
  reponse = rendue;

  await echec();
});

test('API injoignable : indisponible', async () => {
  serveur.close();

  await echec();
});

test('aucune réponse : indisponible après le délai', { timeout: 10_000 }, async () => {
  reponse = () => {};

  await echec();
});
