import { createServer, type RequestListener, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, beforeEach, expect, type MockInstance, test, vi } from 'vitest';
import {
  type Epreuve,
  type FicheTournoi,
  lireFicheTournoi,
  lireParticipants,
  type ParticipantsTournoi,
} from './fiche-tournoi';
import type { paths } from './schema';

const complete = {
  slug: 'coupe-fictive',
  nom: 'Coupe fictive',
  langue: 'fr',
  debut: '2026-10-10',
  fin: '2026-10-11',
  statut: 'a-venir',
  label: 'homologue',
  categorie: 'jeunes',
  en_ligne: false,
  lieu: 'Salle fictive, Cotonou',
  departement: { cle: 'littoral', nom: 'Littoral' },
  inscrits: 12,
  ouverture: '2026-10-01',
  heure: '10:00',
  jeux: [{ slug: 'jeu', nom: 'Jeu', code: 'JEU', participants: 'teams', titulaires: 5, places: 32, inscrits: 12 }],
  image: { adresse: '/a.webp', largeur: 1440, hauteur: 480, declinaisons: [], partage: '/a.jpg' },
  organisateur: { slug: 'communaute', nom: 'Communauté fictive' },
  lieu_accueil: {
    slug: 'salle',
    nom: 'Salle fictive',
    ville: 'Cotonou',
    adresse: 'Rue fictive',
    latitude: 6.36,
    longitude: 2.43,
  },
  presentation: 'Texte.',
  deroule: [{ titre: 'Accueil', phrase: 'Pointage.', horaire: '9 h' }],
  reglement: { points: ['Point'], document: { format: 'PDF', taille: 240_000, langue_fichier: 'fr', adresse: '/r' } },
  accueil: 'Dès 9 h.',
  materiel: 'Manette.',
  spectateurs: 'Entrée libre.',
  age_minimum: 13,
  participation: 2000,
  cloture: '2026-10-09T22:59:00Z',
  annulation: '',
  lien: { prefixe: 't', code: 'otk3' },
} satisfies FicheTournoi;

const vide = {
  ...complete,
  departement: null,
  ouverture: null,
  heure: null,
  jeux: [],
  image: null,
  organisateur: null,
  lieu_accueil: null,
  lieu: '',
  presentation: '',
  deroule: [],
  reglement: { points: [], document: null },
  accueil: '',
  materiel: '',
  spectateurs: '',
  participation: 0,
  cloture: null,
  lien: { prefixe: 't', code: '' },
} satisfies FicheTournoi;

const participants = {
  base: 4,
  total: 0,
  page: 1,
  par_page: 48,
  jeu: 'jeu',
  format: { participants: 'joueurs', titulaires: null },
  non_affiches: 4,
  joueurs: [],
  teams: [],
} satisfies ParticipantsTournoi;

test('une fiche complète, une fiche aux champs vides et des participants suivent le contrat', () => {
  const epreuve: Epreuve = complete.jeux[0]!;

  expect([complete.slug, vide.lien.code, participants.par_page, epreuve.code]).toEqual([
    'coupe-fictive',
    '',
    48,
    'JEU',
  ]);
});

test('le contrat refuse ce que le site ne montre pas', () => {
  // Vérifié par « make typecheck »
  const ouvertes: FicheTournoi = {
    ...complete,
    // @ts-expect-error « inscriptions ouvertes » n'est pas un statut public
    statut: 'inscriptions-ouvertes',
  };
  const places: FicheTournoi = {
    ...complete,
    // @ts-expect-error les places sont par jeu
    places: 32,
  };

  expect([ouvertes.slug, places.slug]).toEqual([complete.slug, complete.slug]);
});

let serveur: Server | undefined;
let demandes: string[];
let journal: MockInstance<typeof console.error>;

beforeEach(() => {
  demandes = [];
  journal = vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  serveur?.closeAllConnections();
  serveur?.close();
  serveur = undefined;
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

/** Fausse API : retient chaque demande, puis répond. */
async function api(reponse: RequestListener): Promise<void> {
  serveur = createServer((requete, sortie) => {
    demandes.push(requete.url!);
    reponse(requete, sortie);
  });
  await new Promise<void>((pret) => serveur!.listen(0, '127.0.0.1', pret));
  vi.stubEnv('API_URL', `http://127.0.0.1:${(serveur.address() as AddressInfo).port}`);
}

const json =
  (statut: number, corps: unknown): RequestListener =>
  (_, sortie) =>
    sortie.writeHead(statut, { 'Content-Type': 'application/json' }).end(JSON.stringify(corps));

test('demande la fiche dans la langue voulue', async () => {
  await api(json(200, complete));

  expect(await lireFicheTournoi('coupe-fictive', 'en')).toEqual({ etat: 'ok', tournoi: complete });
  expect(demandes).toEqual(['/api/v1/tournois/coupe-fictive?langue=en']);
  expect(journal).not.toHaveBeenCalled();
});

test('envoie jeu, page et langue ; aucun critère absent', async () => {
  await api(json(200, participants));

  expect(await lireParticipants('coupe-fictive', { jeu: 'jeu', page: 3 }, 'en')).toEqual({ etat: 'ok', participants });
  await lireParticipants('coupe-fictive', {}, 'fr');

  expect(demandes).toEqual([
    '/api/v1/tournois/coupe-fictive/participants?jeu=jeu&page=3&langue=en',
    '/api/v1/tournois/coupe-fictive/participants?langue=fr',
  ]);
});

const LECTURES = [
  { nom: 'fiche', chemin: '/api/v1/tournois/coupe', lire: (slug = 'coupe') => lireFicheTournoi(slug, 'fr') },
  {
    nom: 'participants',
    chemin: '/api/v1/tournois/coupe/participants',
    lire: (slug = 'coupe') => lireParticipants(slug, { jeu: 'secret' }, 'fr'),
  },
];

const PANNES: [string, RequestListener][] = [
  ['500', json(500, { detail: 'panne' })],
  ['200 vide', (_, r) => r.writeHead(200).end()],
  ['200 en HTML', (_, r) => r.writeHead(200, { 'Content-Type': 'text/html' }).end('<h1>Bad Gateway</h1>')],
];

for (const { nom, chemin, lire } of LECTURES) {
  test(`${nom} : 404 donne « introuvable », sans journal`, async () => {
    await api(json(404, { detail: 'introuvable' }));

    expect(await lire()).toEqual({ etat: 'introuvable' });
    expect(journal).not.toHaveBeenCalled();
  });

  test.each(['..', 'é', 'a/b', '', 'a'.repeat(201)])(`${nom} : « %s » n’est pas demandé`, async (slug) => {
    await api(json(200, {}));

    expect(await lire(slug)).toEqual({ etat: 'introuvable' });
    expect(demandes).toEqual([]);
  });

  test.each(PANNES)(`${nom} : « %s » donne « indisponible »`, async (_cas, reponse) => {
    await api(reponse);

    expect(await lire()).toEqual({ etat: 'indisponible' });
    expect(journal.mock.calls).toHaveLength(1);
    // Le chemin seul : jamais les critères
    expect(journal.mock.calls[0]![0]).toContain(`Tournois indisponibles : ${chemin} :`);
    expect(String(journal.mock.calls[0]![0])).not.toContain('secret');
  });

  test(`${nom} : API injoignable`, async () => {
    vi.stubEnv('API_URL', 'http://127.0.0.1:1');

    expect(await lire()).toEqual({ etat: 'indisponible' });
    expect(journal.mock.calls).toEqual([[`Tournois indisponibles : ${chemin} :`, expect.any(Error)]]);
  });

  test(`${nom} : pas de réponse en trois secondes`, { timeout: 10_000 }, async () => {
    await api(() => {});
    const debut = performance.now();

    expect(await lire()).toEqual({ etat: 'indisponible' });
    expect(performance.now() - debut).toBeGreaterThan(2900);
  });
}

test('les types correspondent au schéma', () => {
  type Fiche = paths['/api/v1/tournois/{slug}']['get']['responses'][200]['content']['application/json'];
  type Liste = paths['/api/v1/tournois/{slug}/participants']['get']['responses'][200]['content']['application/json'];
  // Vérifié par « make typecheck », dans les deux sens
  const ficheLue = (servie: Fiche): FicheTournoi => servie;
  const ficheEcrite = (fiche: FicheTournoi): Fiche => fiche;
  const listeLue = (servie: Liste): ParticipantsTournoi => servie;
  const listeEcrite = (liste: ParticipantsTournoi): Liste => liste;

  expect(ficheEcrite(ficheLue(complete))).toEqual(complete);
  expect(listeEcrite(listeLue(participants))).toEqual(participants);
});
