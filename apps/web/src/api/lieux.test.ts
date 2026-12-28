import { createServer, type RequestListener, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, beforeEach, expect, test, vi, type MockInstance } from 'vitest';
import {
  type AnnuaireLieux,
  type CriteresLieux,
  type FicheLieu,
  lireAnnuaireLieux,
  lireFicheLieu,
  type Responsable,
} from './lieux';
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

const complete = {
  slug: 'lieu-fictif',
  nom: 'Lieu fictif',
  ville: 'Cotonou',
  departement: { cle: 'littoral', nom: 'Littoral' },
  capacite: 120,
  postes: 24,
  adresse: 'Rue 1',
  latitude: 6.3604,
  longitude: 2.4632,
  homologue: true,
  detail_postes: '16 consoles, 8 PC',
  equipements: ['pc'],
  precision_equipements: 'Casques',
  connexion: 'Fibre',
  accessibilite: 'Plain-pied',
  horaires: '10 h – 22 h',
  langue: 'fr',
  photos: [],
  responsable: { nom: 'Personne fictive', telephone: '+229 01 00 00 00 00', courriel: 'lieu@example.example' },
  accueille_tournois: true,
  tournois: { nombre: 1, a_venir: [], passes: [] },
  lien: { prefixe: 'l', code: 'fictif' },
} satisfies FicheLieu;

const depouillee = {
  ...complete,
  capacite: null,
  postes: null,
  adresse: '',
  latitude: null,
  longitude: null,
  detail_postes: '',
  equipements: [],
  precision_equipements: '',
  connexion: '',
  accessibilite: '',
  horaires: '',
  photos: [],
  responsable: null,
} satisfies FicheLieu;

test('une fiche complète et une fiche aux champs absents respectent le contrat', () => {
  const responsable: Responsable | null = complete.responsable;

  expect(responsable?.courriel).toBe('lieu@example.example');
  expect(depouillee.responsable).toBeNull();
});

test('la forme d’une ligne d’annuaire n’est pas celle d’une fiche', () => {
  // @ts-expect-error : « photo » appartient à la ligne ; « make typecheck » échoue si le type cesse de protéger
  const avecPhoto = { ...complete, photo: null } satisfies FicheLieu;
  // @ts-expect-error : dans une fiche, « tournois » n'est pas un nombre
  const avecNombre = { ...complete, tournois: 3 } satisfies FicheLieu;

  expect([avecPhoto.photo, avecNombre.tournois]).toEqual([null, 3]);
});

const ANNUAIRE: AnnuaireLieux = {
  base: 0,
  total: 0,
  page: 1,
  par_page: 12,
  departements: 0,
  lieux: [],
  filtres: { departements: [], villes: [], equipements: [] },
};
const TOUS: CriteresLieux = {
  q: 'cy',
  departement: 'littoral',
  ville: 'Sèmè Kpodji',
  capacite: 100,
  equipement: 'pc',
  tri: 'nom',
  page: 2,
};

test('l’annuaire sans critère demande son chemin avec la seule langue', async () => {
  const chemins = await api(json(200, ANNUAIRE));

  await lireAnnuaireLieux({}, 'fr');

  expect(chemins).toEqual(['/api/v1/lieux?langue=fr']);
});

test('l’annuaire envoie chaque critère, les nombres en texte', async () => {
  const chemins = await api(json(200, ANNUAIRE));

  await lireAnnuaireLieux(TOUS, 'en');

  const demande = new URL(chemins[0]!, 'http://api');
  expect(demande.pathname).toBe('/api/v1/lieux');
  expect(Object.fromEntries(demande.searchParams)).toEqual({
    ...TOUS,
    capacite: '100',
    page: '2',
    langue: 'en',
  });
});

test('un critère absent n’est pas envoyé', async () => {
  const chemins = await api(json(200, ANNUAIRE));

  await lireAnnuaireLieux({ q: undefined, capacite: undefined, page: undefined }, 'fr');

  expect(chemins).toEqual(['/api/v1/lieux?langue=fr']);
});

test('la fiche est demandée dans la langue voulue', async () => {
  const chemins = await api(json(200, complete));

  await lireFicheLieu('cyber-akpakpa', 'en');

  expect(chemins).toEqual(['/api/v1/lieux/cyber-akpakpa?langue=en']);
});

test('un 200 rend l’annuaire et la fiche, sans rien journaliser', async () => {
  await api((requete, sortie) =>
    json(200, requete.url!.startsWith('/api/v1/lieux/') ? complete : ANNUAIRE)(requete, sortie),
  );

  expect(await lireAnnuaireLieux({}, 'fr')).toEqual({ etat: 'ok', annuaire: ANNUAIRE });
  expect(await lireFicheLieu('lieu-fictif', 'fr')).toEqual({ etat: 'ok', lieu: complete });
  expect(journal).not.toHaveBeenCalled();
});

test('une fiche absente donne « introuvable », sans rien journaliser', async () => {
  await api(json(404, { detail: 'introuvable' }));

  expect(await lireFicheLieu('lieu-fictif', 'fr')).toEqual({ etat: 'introuvable' });
  expect(journal).not.toHaveBeenCalled();
});

test.each([
  ['..', '..'],
  ['é', 'é'],
  ['a/b', 'a/b'],
  ['vide', ''],
  ['201 caractères', 'a'.repeat(201)],
])('aucune demande pour une adresse de lieu mal formée (%s)', async (_nom, slug) => {
  const chemins = await api(json(200, complete));

  expect(await lireFicheLieu(slug, 'fr')).toEqual({ etat: 'introuvable' });
  expect(chemins).toEqual([]);
});

const LECTURES = [
  {
    nom: 'annuaire',
    chemin: '/api/v1/lieux',
    lire: () => lireAnnuaireLieux({ q: 'saisie secrète' }, 'fr'),
  },
  { nom: 'fiche', chemin: '/api/v1/lieux/lieu-fictif', lire: () => lireFicheLieu('lieu-fictif', 'fr') },
];

const PANNES: [string, RequestListener][] = [
  ['500', json(500, { detail: 'panne' })],
  ['200 vide', (_, r) => r.writeHead(200).end()],
  ['200 en HTML', (_, r) => r.writeHead(200, { 'Content-Type': 'text/html' }).end('<h1>Bad Gateway</h1>')],
];

for (const { nom, chemin, lire } of LECTURES) {
  test.each(PANNES)(`${nom} : « %s » donne « indisponible »`, async (_cas, reponse) => {
    await api(reponse);

    expect(await lire()).toEqual({ etat: 'indisponible' });
    // La recherche saisie n'est jamais écrite
    expect(journal.mock.calls[0]![0]).toContain(`Lieux indisponibles : ${chemin} :`);
    expect(String(journal.mock.calls[0]![0])).not.toContain('secr');
  });

  test(`${nom} : API injoignable`, async () => {
    vi.stubEnv('API_URL', 'http://127.0.0.1:1');

    expect(await lire()).toEqual({ etat: 'indisponible' });
    expect(journal.mock.calls).toEqual([[`Lieux indisponibles : ${chemin} :`, expect.any(Error)]]);
  });

  test(`${nom} : pas de réponse en trois secondes`, { timeout: 10_000 }, async () => {
    await api(() => {});
    const debut = performance.now();

    expect(await lire()).toEqual({ etat: 'indisponible' });
    expect(performance.now() - debut).toBeGreaterThan(2900);
  });
}

test('un annuaire introuvable est une panne', async () => {
  await api(json(404, { detail: 'introuvable' }));

  expect(await lireAnnuaireLieux({}, 'fr')).toEqual({ etat: 'indisponible' });
  expect(journal.mock.calls).toEqual([['Lieux indisponibles : /api/v1/lieux : statut 404']]);
});

test('le schéma généré respecte le contrat des lieux', () => {
  type Annuaire = paths['/api/v1/lieux']['get']['responses'][200]['content']['application/json'];
  type Fiche = paths['/api/v1/lieux/{slug}']['get']['responses'][200]['content']['application/json'];
  type Demande = NonNullable<paths['/api/v1/lieux']['get']['parameters']['query']>;
  // Vérifié par « make typecheck », dans les deux sens pour les réponses
  const lue = (servie: Annuaire): AnnuaireLieux => servie;
  const ecrite = (annuaire: AnnuaireLieux): Annuaire => annuaire;
  const ficheLue = (servie: Fiche): FicheLieu => servie;
  const ficheEcrite = (fiche: FicheLieu): Fiche => fiche;
  // Les critères partent en texte : le schéma ne connaît que des chaînes
  type Envoyes = { [cle in keyof CriteresLieux]: `${NonNullable<CriteresLieux[cle]>}` };
  const demandee = (envoyes: Envoyes): Demande => envoyes;

  expect(ecrite(lue(ANNUAIRE))).toBe(ANNUAIRE);
  expect(ficheEcrite(ficheLue(complete))).toEqual(complete);
  expect(demandee({ capacite: '100', page: '2' })).toEqual({ capacite: '100', page: '2' });
});
