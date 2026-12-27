import { createServer, type RequestListener, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, beforeEach, expect, test, vi, type MockInstance } from 'vitest';
import {
  lireAnnuaireAssociations,
  lireFicheAssociation,
  type AnnuaireAssociations,
  type CriteresAssociations,
  type FicheAssociation,
} from './associations';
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

const ANNUAIRE: AnnuaireAssociations = {
  base: 0,
  total: 0,
  page: 1,
  par_page: 12,
  departements: 0,
  associations: [],
  filtres: { departements: [], villes: [], jeux: [] },
};
const FICHE: FicheAssociation = {
  slug: 'club',
  nom: 'Club fictif',
  sigle: 'CF',
  logo: null,
  ville: 'Cotonou',
  departement: { cle: 'littoral', nom: 'Littoral' },
  presentation: '',
  langue: 'fr',
  telephone: '',
  courriel: '',
  site: '',
  teams: [],
};

test('annuaire : l’adresse demandée porte les critères, la page en texte', async () => {
  const chemins = await api(json(200, ANNUAIRE));

  await lireAnnuaireAssociations({ q: 'a', ville: 'Cotonou', page: 2 });
  await lireAnnuaireAssociations({});

  expect(chemins).toEqual(['/api/v1/associations?q=a&ville=Cotonou&page=2', '/api/v1/associations']);
});

test('annuaire : rend les données, sans rien journaliser', async () => {
  await api(json(200, ANNUAIRE));

  expect(await lireAnnuaireAssociations({})).toEqual({ etat: 'ok', annuaire: ANNUAIRE });
  expect(journal).not.toHaveBeenCalled();
});

test('annuaire : 500, 404 et coupure rendent « indisponible », la cause écrite sans la recherche saisie', async () => {
  let statut = 500;
  await api((requete, sortie) => json(statut, {})(requete, sortie));

  expect(await lireAnnuaireAssociations({ q: 'secret' })).toEqual({ etat: 'indisponible' });
  statut = 404;
  expect(await lireAnnuaireAssociations({ q: 'secret' })).toEqual({ etat: 'indisponible' });
  vi.stubEnv('API_URL', 'http://127.0.0.1:1');
  expect(await lireAnnuaireAssociations({ q: 'secret' })).toEqual({ etat: 'indisponible' });

  const debut = 'Associations indisponibles : /api/v1/associations :';
  expect(journal.mock.calls).toEqual([
    [`${debut} statut 500`],
    [`${debut} statut 404`],
    [debut, expect.any(Error)],
  ]);
  expect(String((journal.mock.calls[2]![1] as Error).cause)).not.toContain('secret');
});

test.each(['fr', 'en'] as const)('fiche : demande /api/v1/associations/{slug}?langue=%s', async (langue) => {
  const chemins = await api(json(200, FICHE));

  expect(await lireFicheAssociation('cotonou-esports-club', langue)).toEqual({ etat: 'ok', association: FICHE });
  expect(chemins).toEqual([`/api/v1/associations/cotonou-esports-club?langue=${langue}`]);
  expect(journal).not.toHaveBeenCalled();
});

test('fiche : 404 rend « introuvable », 500 et coupure « indisponible »', async () => {
  let statut = 404;
  await api((requete, sortie) => json(statut, {})(requete, sortie));

  expect(await lireFicheAssociation('club', 'fr')).toEqual({ etat: 'introuvable' });
  expect(journal).not.toHaveBeenCalled();
  statut = 500;
  expect(await lireFicheAssociation('club', 'fr')).toEqual({ etat: 'indisponible' });
  vi.stubEnv('API_URL', 'http://127.0.0.1:1');
  expect(await lireFicheAssociation('club', 'fr')).toEqual({ etat: 'indisponible' });

  const debut = 'Associations indisponibles : /api/v1/associations/club :';
  expect(journal.mock.calls).toEqual([[`${debut} statut 500`], [debut, expect.any(Error)]]);
});

test.each(['..', 'a/b', '', 'a'.repeat(201)])(
  'fiche : un slug « %s » rend « introuvable » sans aucun appel',
  async (slug) => {
    const chemins = await api(json(200, FICHE));

    expect(await lireFicheAssociation(slug, 'fr')).toEqual({ etat: 'introuvable' });
    expect(chemins).toEqual([]);
  },
);

test('le schéma généré respecte les contrats', () => {
  type Liste = paths['/api/v1/associations']['get'];
  type Fiche = paths['/api/v1/associations/{slug}']['get'];
  type ServiListe = Liste['responses'][200]['content']['application/json'];
  type ServieFiche = Fiche['responses'][200]['content']['application/json'];
  // Vérifié par « make typecheck », dans les deux sens : un schéma qui s'écarte ne compile plus
  const listeLue = (servie: ServiListe): AnnuaireAssociations => servie;
  const listeEcrite = (annuaire: AnnuaireAssociations): ServiListe => annuaire;
  const ficheLue = (servie: ServieFiche): FicheAssociation => servie;
  const ficheEcrite = (association: FicheAssociation): ServieFiche => association;
  const requete = ({ page, ...c }: CriteresAssociations): Liste['parameters']['query'] => ({
    ...c,
    page: page ? String(page) : undefined,
  });

  expect(listeEcrite(listeLue(ANNUAIRE))).toBe(ANNUAIRE);
  expect(ficheEcrite(ficheLue(FICHE))).toBe(FICHE);
  expect(requete({ page: 2 })).toEqual({ page: '2' });
});
