import { createServer, type RequestListener, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { Echeance, Resultat, SelectionResume, Selections } from '@/api/selections';
import type { Parametres } from '@/composants/FilterChips/adresse';
import { PAGES } from '@/config/navigation';
import PageSelections, { generateMetadata } from './page';

let serveur: Server;
let demandes: URL[];
let reponse: RequestListener;

const echeance = (autres: Partial<Echeance> = {}): Echeance => ({
  nom: 'Championnats d’Afrique',
  lieu: 'Cotonou',
  langue: 'fr',
  debut: '2027-02-01',
  precision: 'mois',
  type: 'competition',
  selections: [],
  ...autres,
});
const selection = (slug: string, autres: Partial<SelectionResume> = {}): SelectionResume => ({
  slug,
  jeu: { nom: `Jeu ${slug}`, code: 'TK8' },
  categorie: 'open',
  saison: '2026–2027',
  joueurs: 5,
  image: null,
  prochaine: null,
  ...autres,
});
const resultat = (autres: Partial<Resultat> = {}): Resultat => ({
  rang: 2,
  competition: 'Coupe continentale',
  langue: 'fr',
  mois: '2026-02',
  jeu: 'Tekken 8',
  categorie: 'open',
  joueur: null,
  ...autres,
});
const JEUX = [
  { nom: 'Tekken 8', code: 'TK8' },
  { nom: 'Street Fighter 6', code: 'SF6' },
];

const servir = (liste: Partial<Selections> = {}) => {
  const corps: Selections = {
    jeux: JEUX,
    selections: [selection('zoulou'), selection('alpha')],
    palmares: [resultat()],
    echeances: [echeance()],
    ...liste,
  };
  reponse = (_, sortie) => sortie.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(corps));
};
const panne = () => {
  reponse = (_, sortie) => sortie.writeHead(500).end();
};

beforeEach(async () => {
  demandes = [];
  servir();
  serveur = createServer((requete, sortie) => {
    demandes.push(new URL(requete.url!, 'http://api'));
    reponse(requete, sortie);
  });
  await new Promise<void>((pret) => serveur.listen(0, '127.0.0.1', pret));
  vi.stubEnv('API_URL', `http://127.0.0.1:${(serveur.address() as AddressInfo).port}`);
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

const OUVERTE = PAGES.selections.disponible;

afterEach(() => {
  PAGES.selections.disponible = OUVERTE;
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  serveur.closeAllConnections();
  serveur.close();
});

const proprietes = (parametres: Parametres = {}, langue = 'fr') => ({
  params: Promise.resolve({ langue }),
  searchParams: Promise.resolve(parametres),
});
const rendre = async (parametres: Parametres = {}, langue = 'fr') =>
  renderToStaticMarkup(await PageSelections(proprietes(parametres, langue))).replaceAll('&amp;', '&');

/** Les liens d'un des deux filtres, avec leur état. */
const filtre = (html: string, nom: string) => {
  const nav = new RegExp(`<nav class="c-category-filter" aria-label="${nom}">(.*?)</nav>`).exec(html)![1]!;
  return [...nav.matchAll(/<a ([^>]*)><span[^>]*>([^<]*)<\/span><\/a>/g)].map(([, attributs, libelle]) => ({
    libelle,
    href: /href="([^"]*)"/.exec(attributs!)![1],
    actif: attributs!.includes('aria-current="true"'),
  }));
};
const actifs = (html: string, nom: string) =>
  filtre(html, nom)
    .filter((f) => f.actif)
    .map((f) => f.libelle);
const titres = (html: string) =>
  [...html.matchAll(/<h3 class="c-selection-card__titre">(.*?)<\/h3>/g)].map(([, titre]) =>
    titre!.replace(/<[^>]*>/g, ''),
  );

test('transmet à l’API les filtres et la langue', async () => {
  await rendre({ jeu: 'TK8', categorie: 'open', tri: 'x' }, 'en');

  expect(Object.fromEntries(demandes[0]!.searchParams)).toEqual({ jeu: 'TK8', categorie: 'open', langue: 'en' });
});

test('le bandeau : un seul titre de page, un seul sigle, deux chapôs', async () => {
  const html = await rendre();

  expect(html).toContain('<main class="p-selections">');
  expect(html.match(/<h1[^>]*>Équipes nationales<\/h1>/g)).toHaveLength(1);
  expect(html.match(/aria-hidden="true">FBSE</g)).toHaveLength(1);
  expect(html).toContain('République du Bénin');
  expect(html).toContain('Les sélections du Bénin');
  expect(html).toContain('compétitions continentales et mondiales.');
});

test('les cartes dans l’ordre reçu, sous un titre de section', async () => {
  const html = await rendre();

  expect(titres(html)).toEqual(['Jeu zoulou — Open', 'Jeu alpha — Open']);
  expect(html).toContain('<h2 class="u-sr-only">Les sélections</h2>');
  expect(html).toContain('<p class="u-sr-only" role="status"></p>');
});

test('les jeux dans l’ordre reçu, puis les trois catégories ; « tous » actif sans filtre', async () => {
  const html = await rendre();

  expect(filtre(html, 'Filtrer par jeu').map((f) => f.libelle)).toEqual([
    'Tous les jeux',
    'Tekken 8',
    'Street Fighter 6',
  ]);
  expect(filtre(html, 'Filtrer par catégorie').map((f) => f.libelle)).toEqual(['Toutes', 'Open', 'Féminin', 'Jeunes']);
  expect(actifs(html, 'Filtrer par jeu')).toEqual(['Tous les jeux']);
  expect(actifs(html, 'Filtrer par catégorie')).toEqual(['Toutes']);
});

test('un filtre de jeu garde la catégorie, et inversement', async () => {
  const html = await rendre({ jeu: 'TK8', categorie: 'jeunes' }, 'en');

  expect(filtre(html, 'Filter by game').map((f) => f.href)).toEqual([
    '/en/selections?categorie=jeunes',
    '/en/selections?jeu=TK8&categorie=jeunes',
    '/en/selections?jeu=SF6&categorie=jeunes',
  ]);
  expect(filtre(html, 'Filter by category').map((f) => f.href)).toEqual([
    '/en/selections?jeu=TK8',
    '/en/selections?jeu=TK8&categorie=open',
    '/en/selections?jeu=TK8&categorie=feminin',
    '/en/selections?jeu=TK8&categorie=jeunes',
  ]);
});

test('aria-current sur le jeu et la catégorie actifs, et le nombre de résultats annoncé', async () => {
  const html = await rendre({ jeu: 'SF6', categorie: 'feminin' });

  expect(actifs(html, 'Filtrer par jeu')).toEqual(['Street Fighter 6']);
  expect(actifs(html, 'Filtrer par catégorie')).toEqual(['Féminin']);
  expect(html).toContain('<p class="u-sr-only" role="status">2 sélections</p>');
});

test('code de jeu absent de la liste : « Tous les jeux » actif, non repris dans les liens', async () => {
  const html = await rendre({ jeu: 'tk8' });

  expect(actifs(html, 'Filtrer par jeu')).toEqual(['Tous les jeux']);
  expect(filtre(html, 'Filtrer par catégorie').map((f) => f.href)).toContain('/selections?categorie=open');
  expect(filtre(html, 'Filtrer par catégorie')[0]!.href).toBe('/selections');
  expect(html).toContain('<p class="u-sr-only" role="status"></p>');
});

test('filtre sans résultat : texte de la maquette, palmarès et compétitions toujours là', async () => {
  servir({ selections: [] });

  const html = await rendre({ categorie: 'jeunes' });

  expect(html).toContain('Aucune sélection constituée pour cette combinaison.');
  expect(html).toContain('à l’approche de chaque échéance internationale.');
  expect(html).not.toContain('<article');
  expect(html).not.toContain('Les sélections</h2>');
  expect(html).toContain('<p class="u-sr-only" role="status">0 sélection</p>');
  expect(html).toContain('>Palmarès international</h2>');
  expect(html).toContain('>Prochaines compétitions</h2>');
});

test('aucune sélection sans filtre : ni filtres, ni grille, ni état vide', async () => {
  servir({ selections: [] });

  const html = await rendre();

  expect(html).not.toContain('c-category-filter');
  expect(html).not.toContain('c-empty-state');
  expect(html).not.toContain('Les sélections</h2>');
  expect(html).toContain('>Palmarès international</h2>');
});

test('palmarès et compétitions nomment les sélections', async () => {
  servir({ echeances: [echeance({ selections: [{ slug: 'x', jeu: 'MLBB', categorie: 'open' }] })] });

  const html = await rendre();

  expect(html).toContain('c-palmares--selection');
  expect(html).toContain('Sélection Tekken 8 Open');
  expect(html).toContain('c-echeances--selections');
  expect(html).toContain('MLBB Open');
});

test.each([
  ['palmares', 'Palmarès international', 'c-palmares'],
  ['echeances', 'Prochaines compétitions', 'c-echeances'],
])('%s vide : ni titre ni liste', async (cle, titre, classe) => {
  servir({ [cle]: [] });

  const html = await rendre();

  expect(html).not.toContain(titre);
  expect(html).not.toContain(classe);
});

test('cartes sans lien tant que le registre ne déclare pas la page', async () => {
  PAGES.selections.disponible = false;

  expect(await rendre()).not.toContain('c-selection-card__lien');
});

test('page déclarée : chaque carte mène à sa fiche', async () => {
  PAGES.selections.disponible = true;

  const html = await rendre({}, 'en');

  expect(html).toContain('href="/en/selections/zoulou"');
  expect(html).toContain('href="/en/selections/alpha"');
});

const MENTION = /class="c-lang-notice"/g;

test('une seule mention sous /en pour plusieurs contenus non traduits, aucune en français', async () => {
  servir({ selections: [selection('a', { prochaine: echeance() })] });

  expect((await rendre({}, 'en')).match(MENTION)).toHaveLength(1);
  expect(await rendre()).not.toMatch(MENTION);
});

test.each([
  ['une carte', { selections: [selection('a', { prochaine: echeance() })], palmares: [], echeances: [] }],
  ['le palmarès', { palmares: [resultat()], echeances: [] }],
  ['les compétitions', { palmares: [], echeances: [echeance()] }],
])('mention quand seule %s n’est pas traduite', async (_nom, liste) => {
  servir(liste);

  expect((await rendre({}, 'en')).match(MENTION)).toHaveLength(1);
});

test('aucune mention quand tout est traduit', async () => {
  servir({ palmares: [resultat({ langue: 'en' })], echeances: [echeance({ langue: 'en' })] });

  expect(await rendre({}, 'en')).not.toMatch(MENTION);
});

test('panne : état d’erreur, Réessayer vers les mêmes filtres, noindex', async () => {
  panne();
  vi.spyOn(console, 'error').mockImplementation(() => {});

  const html = await rendre({ jeu: 'TK8', categorie: 'open', tri: 'x' }, 'en');

  expect(html).toContain('c-error-state');
  expect(html).toContain('Teams unavailable');
  expect(html).toContain('href="/en/selections?jeu=TK8&categorie=open"');
  expect(html).toContain('<meta name="robots" content="noindex"/>');
  expect(html).toContain('National teams</h1>');
  expect(html).not.toContain('c-category-filter');
});

test('indexée sans filtre, avec canonique et hreflang, sans appeler l’API', async () => {
  const metadonnees = await generateMetadata(proprietes({}, 'en'));

  expect(metadonnees).toMatchObject({
    title: 'National teams',
    alternates: {
      canonical: 'https://fbse.bj/en/selections',
      languages: { fr: 'https://fbse.bj/selections', en: 'https://fbse.bj/en/selections' },
    },
  });
  expect(metadonnees.robots).toBeUndefined();
  expect(demandes).toEqual([]);
});

test.each([[{ jeu: 'TK8' }], [{ categorie: 'open' }]])('non indexée avec %o', async (parametres) => {
  expect(await generateMetadata(proprietes(parametres))).toMatchObject({ robots: { index: false, follow: false } });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(PageSelections(proprietes({}, 'de'))).rejects.toMatchObject(introuvable);
  await expect(generateMetadata(proprietes({}, 'de'))).rejects.toMatchObject(introuvable);
});
