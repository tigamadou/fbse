import { createServer, type RequestListener, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { AnnuaireAssociations, LigneAssociation } from '@/api/associations';
import type { Parametres } from '@/composants/FilterChips/adresse';
import PageAssociations, { generateMetadata } from './page';

vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  useRouter: () => ({ push: vi.fn() }),
}));

let serveur: Server;
let demandes: string[];
let reponse: RequestListener;

const ligne = (slug: string, nom: string): LigneAssociation => ({
  slug,
  nom,
  sigle: 'CF',
  logo: null,
  ville: 'Cotonou',
  departement: { cle: 'littoral', nom: 'Littoral' },
  teams: 2,
});

const annuaire = (autres: Partial<AnnuaireAssociations> = {}): AnnuaireAssociations => ({
  base: 6,
  total: 6,
  page: 1,
  par_page: 12,
  departements: 5,
  associations: [ligne('club-un', 'Club un'), ligne('club-deux', 'Club deux')],
  filtres: {
    departements: [{ cle: 'littoral', nom: 'Littoral' }],
    villes: ['Cotonou', 'Sèmè Kpodji'],
    jeux: [{ slug: 'tekken-8', nom: 'Tekken 8', code: 'TK8' }],
  },
  ...autres,
});

const servir = (autres: Partial<AnnuaireAssociations> = {}) => {
  reponse = (_, sortie) =>
    sortie.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(annuaire(autres)));
};
const vider = () =>
  servir({
    base: 0,
    total: 0,
    departements: 0,
    associations: [],
    filtres: { departements: [], villes: [], jeux: [] },
  });
const panne = () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  reponse = (_, sortie) => sortie.writeHead(500).end();
};

beforeEach(async () => {
  demandes = [];
  servir();
  serveur = createServer((requete, sortie) => {
    demandes.push(requete.url!);
    reponse(requete, sortie);
  });
  await new Promise<void>((pret) => serveur.listen(0, '127.0.0.1', pret));
  vi.stubEnv('API_URL', `http://127.0.0.1:${(serveur.address() as AddressInfo).port}`);
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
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
  renderToStaticMarkup(await PageAssociations(proprietes(parametres, langue))).replaceAll('&amp;', '&');

const liens = (html: string) => [...html.matchAll(/ href="([^"]*)"/g)].map(([, href]) => href!);
const total = (html: string) => /<p class="p-associations__total">(.*?)<\/p>/.exec(html)?.[1];
const statut = (html: string) => /<p class="u-sr-only" role="status">(.*?)<\/p>/.exec(html)?.[1];
const puces = (html: string) =>
  [
    ...html.matchAll(
      /<a class="c-filter-chips__lien" href="([^"]*)"><span class="c-filter-chips__(puce|tout)">(.*?)<\/a>/g,
    ),
  ].map(([, href, , contenu]) => [
    contenu!
      .replace(/<span[^>]*>[^<]*<\/span>/g, '')
      .replace(/<[^>]*>/g, '')
      .trim(),
    href,
  ]);

test('un h1, le fil, un seul appel à l’API', async () => {
  const html = await rendre();

  expect(html.match(/<h1[^>]*>Associations<\/h1>/g)).toHaveLength(1);
  expect(html).toContain('<main class="p-associations">');
  expect(html).toContain('<a class="c-breadcrumb__lien" href="/">Accueil</a>');
  expect(html).toContain('<span class="c-breadcrumb__texte" aria-current="page">Associations</span>');
  expect(demandes).toEqual(['/api/v1/associations']);
  expect(statut(html)).toBe('');
});

test.each([
  ['fr', '6\u00a0associations · 5\u00a0départements'],
  ['en', '6\u00a0associations · 5\u00a0departments'],
])('le total sans filtre en %s', async (langue, attendu) => {
  expect(total(await rendre({}, langue))).toBe(attendu);
});

test.each([
  ['fr', '2\u00a0résultats'],
  ['en', '2\u00a0results'],
])('le total filtré en %s, aussi annoncé', async (langue, attendu) => {
  servir({ total: 2 });

  const html = await rendre({ q: 'a' }, langue);

  expect(total(html)).toBe(attendu);
  expect(statut(html)).toBe(attendu);
});

test('demande les critères de forme valide', async () => {
  await rendre({
    q: ' cec ',
    departement: 'littoral',
    ville: 'Sèmè Kpodji',
    jeu: 'tekken-8',
    page: '2',
    tri: 'anciennete',
  });

  expect(demandes).toHaveLength(1);
  expect(Object.fromEntries(new URL(demandes[0]!, 'http://api').searchParams)).toEqual({
    q: 'cec',
    departement: 'littoral',
    ville: 'Sèmè Kpodji',
    jeu: 'tekken-8',
    page: '2',
  });
});

test('la recherche et les trois filtres, sans tri ni bascule', async () => {
  const html = await rendre();

  expect(html).toContain('placeholder="Nom ou sigle"');
  for (const nom of ['departement', 'ville', 'jeu']) expect(html).toContain(`name="${nom}"`);
  expect(html).toContain('<option value="Sèmè Kpodji">Sèmè Kpodji</option>');
  expect(html).not.toMatch(/c-view-switch|c-directory-filters__tri|c-alphabet-index/);
});

test.each([
  ['rempli', () => servir()],
  ['vide', vider],
  ['sans résultat', () => servir({ total: 0, associations: [] })],
  ['en panne', panne],
])('« Affilier mon association » mène au contact, annuaire %s', async (_etat, preparer) => {
  preparer();

  for (const [langue, href, libelle] of [
    ['fr', '/contact?objet=affiliation', 'Affilier mon association'],
    ['en', '/en/contact?objet=affiliation', 'Affiliate my association'],
  ]) {
    const html = await rendre({ q: 'zz' }, langue);

    expect(html).toContain(`<a href="${href}" class="c-button c-button--secondaire c-button--48`);
    expect(html).toContain(`>${libelle}</a>`);
  }
});

test.each([
  ['fr', '/associations/club-un'],
  ['en', '/en/associations/club-un'],
])('chaque carte mène à sa fiche, même registre fermé (%s)', async (langue, fiche) => {
  expect(liens(await rendre({}, langue))).toContain(fiche);
});

test.each([{}, { q: 'a', ville: 'Cotonou', page: '3' }])(
  'base vide avec %j : le titre et l’état vide, ni filtres ni pages',
  async (parametres) => {
    vider();

    const html = await rendre(parametres as Parametres);

    expect(html).toContain('<h2 class="c-empty-state__titre">Aucune association pour le moment</h2>');
    for (const absent of ['c-directory-filters', 'c-filter-chips', 'c-pagination']) expect(html).not.toContain(absent);
    expect(total(html)).toBeUndefined();
  },
);

test.each([
  [{ q: 'zz' }, 'fr', 'Aucune association trouvée pour «\u00a0zz\u00a0»', '/associations', 'Tout effacer'],
  [{ ville: 'Cotonou' }, 'fr', 'Aucune association trouvée', '/associations', 'Tout effacer'],
  [{ q: 'zz' }, 'en', 'No association found for “zz”', '/en/associations', 'Clear all'],
])('sans résultat avec %j en %s : message et « Tout effacer »', async (parametres, langue, titre, href, action) => {
  servir({ total: 0, associations: [] });

  const html = await rendre(parametres, langue);

  expect(html).toContain(`<h2 class="c-empty-state__titre">${titre}</h2>`);
  expect(html).toMatch(new RegExp(`<a href="${href}" class="c-button[^"]*">${action}</a>`));
  expect(html).toContain('c-directory-filters');
  for (const absent of ['c-association-directory', 'c-pagination']) expect(html).not.toContain(absent);
});

test('panne : ErrorState, meta noindex, « Réessayer » garde les filtres', async () => {
  panne();

  const html = await rendre({ q: 'cec', ville: 'Sèmè Kpodji', page: '2' });

  expect(html).toContain('<meta name="robots" content="noindex"/>');
  expect(html.match(/<h1[^>]*>Associations<\/h1>/g)).toHaveLength(1);
  expect(html).toContain('c-error-state');
  expect(liens(html)).toContain('/associations?q=cec&ville=S%C3%A8m%C3%A8+Kpodji&page=2');
  expect(html).not.toContain('c-directory-filters');
});

test('les puces des filtres appliqués seulement, dans l’ordre', async () => {
  const html = await rendre({ jeu: 'tekken-8', ville: 'inconnue', departement: 'littoral', q: 'ce' });

  expect(puces(html)).toEqual([
    ['«\u00a0ce\u00a0»', '/associations?departement=littoral&jeu=tekken-8'],
    ['Littoral', '/associations?q=ce&jeu=tekken-8'],
    ['Tekken 8', '/associations?q=ce&departement=littoral'],
    ['Tout effacer', '/associations'],
  ]);
  expect(liens(html).filter((href) => href.includes('inconnu'))).toEqual([]);
});

test('une ville appliquée a sa puce', async () => {
  expect(puces(await rendre({ ville: 'Cotonou' }))[0]).toEqual(['Cotonou', '/associations']);
});

test('treize associations font deux pages', async () => {
  servir({ base: 13, total: 13 });

  const html = await rendre();

  expect(html).toContain('1–12 sur 13 associations');
  expect(liens(html)).toContain('/associations?page=2');
});

test.each([
  ['fr', 'Les associations d’esport affiliées à la Fédération Béninoise des Sports Électroniques.', ''],
  ['en', 'Esports associations affiliated with the Benin Esports Federation.', '/en'],
])('métadonnées en %s, sans demander l’annuaire nu', async (langue, description, prefixe) => {
  expect(await generateMetadata(proprietes({}, langue))).toEqual({
    title: 'Associations',
    description,
    alternates: {
      canonical: `https://fbse.bj${prefixe}/associations`,
      languages: {
        fr: 'https://fbse.bj/associations',
        en: 'https://fbse.bj/en/associations',
        'x-default': 'https://fbse.bj/associations',
      },
    },
  });
  expect(demandes).toEqual([]);
});

test.each([
  [{ page: '2' }, 2, 'https://fbse.bj/associations?page=2'],
  [{ jeu: 'inconnu' }, 1, 'https://fbse.bj/associations'],
])('%j reste indexable, sans la valeur ignorée', async (parametres, page, canonique) => {
  servir({ page });

  const balises = await generateMetadata(proprietes(parametres));

  expect(balises.robots).toBeUndefined();
  expect(balises.alternates?.canonical).toBe(canonique);
});

test.each([
  [{ q: 'a' }, 'https://fbse.bj/associations?q=a'],
  [{ jeu: 'tekken-8' }, 'https://fbse.bj/associations?jeu=tekken-8'],
  [{ ville: 'Cotonou' }, 'https://fbse.bj/associations?ville=Cotonou'],
  [{ departement: 'littoral' }, 'https://fbse.bj/associations?departement=littoral'],
])('%j n’est pas indexé', async (parametres, canonique) => {
  const balises = await generateMetadata(proprietes(parametres));

  expect(balises.robots).toEqual({ index: false, follow: false });
  expect(balises.alternates?.canonical).toBe(canonique);
});

test('en panne, les critères de forme valide comptent comme appliqués', async () => {
  panne();

  const balises = await generateMetadata(proprietes({ ville: 'inconnue' }));

  expect(balises.robots).toEqual({ index: false, follow: false });
});

test('langue inconnue : 404', async () => {
  await expect(rendre({}, 'de')).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404');
  await expect(generateMetadata(proprietes({}, 'de'))).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404');
});
