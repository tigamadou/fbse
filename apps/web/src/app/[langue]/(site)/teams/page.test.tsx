import { createServer, type RequestListener, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { AnnuaireTeams, LigneTeam } from '@/api/annuaires';
import type { Parametres } from '@/composants/FilterChips/adresse';
import { PAGES } from '@/config/navigation';
import PageTeams, { generateMetadata } from './page';

vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  useRouter: () => ({ push: vi.fn() }),
}));

let serveur: Server;
let demandes: string[];
let reponse: RequestListener;

const team = (slug: string, nom: string, tag: string): LigneTeam => ({
  slug,
  nom,
  tag,
  logo: null,
  ville: 'Cotonou',
  departement: { cle: 'littoral', nom: 'Littoral' },
  jeux: [],
  membres: 3,
  creation: null,
  tournois: 0,
});

const annuaire = (autres: Partial<AnnuaireTeams> = {}): AnnuaireTeams => ({
  base: 2,
  total: 2,
  page: 1,
  par_page: 12,
  teams: [team('cotonou-titans', 'Cotonou Titans', 'CTN'), team('lions', 'Lions', 'ATL')],
  filtres: {
    jeux: [{ slug: 'tekken-8', nom: 'Tekken 8', code: 'TK8' }],
    villes: ['Cotonou', 'Sèmè Kpodji'],
    departements: [{ cle: 'littoral', nom: 'Littoral' }],
  },
  ...autres,
});

const servir = (autres: Partial<AnnuaireTeams> = {}) => {
  reponse = (_, sortie) =>
    sortie.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(annuaire(autres)));
};
const panne = () => {
  reponse = (_, sortie) => sortie.writeHead(500).end();
};

const DISPONIBLES = { joueurs: PAGES.joueurs.disponible, teams: PAGES.teams.disponible };

beforeEach(async () => {
  demandes = [];
  servir();
  PAGES.joueurs.disponible = true;
  PAGES.teams.disponible = true;
  serveur = createServer((requete, sortie) => {
    demandes.push(requete.url!);
    reponse(requete, sortie);
  });
  await new Promise<void>((pret) => serveur.listen(0, '127.0.0.1', pret));
  vi.stubEnv('API_URL', `http://127.0.0.1:${(serveur.address() as AddressInfo).port}`);
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
  PAGES.joueurs.disponible = DISPONIBLES.joueurs;
  PAGES.teams.disponible = DISPONIBLES.teams;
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
  renderToStaticMarkup(await PageTeams(proprietes(parametres, langue))).replaceAll('&amp;', '&');

const liens = (html: string) => [...html.matchAll(/ href="([^"]*)"/g)].map(([, href]) => href!);
const total = (html: string) => /<p class="p-teams__total">(.*?)<\/p>/.exec(html)?.[1];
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

test('un titre, le fil et la demande de l’annuaire nu', async () => {
  const html = await rendre();

  expect(html.match(/<h1[^>]*>Teams<\/h1>/g)).toHaveLength(1);
  expect(html).toContain('<main class="p-teams">');
  expect(html).toContain('<a class="c-breadcrumb__lien" href="/">Accueil</a>');
  expect(html).toContain('<span class="c-breadcrumb__texte" aria-current="page">Teams</span>');
  expect(demandes).toEqual(['/api/v1/teams']);
  expect(statut(html)).toBe('');
});

test.each([
  [1, 'fr', '1\u00a0team référencée'],
  [2, 'fr', '2\u00a0teams référencées'],
  [1, 'en', '1\u00a0team listed'],
  [2, 'en', '2\u00a0teams listed'],
])('le total sans filtre, à %i en %s', async (n, langue, attendu) => {
  servir({ base: n, total: n });

  expect(total(await rendre({}, langue))).toBe(attendu);
});

test.each([
  [0, 'fr', '0\u00a0résultat'],
  [1, 'fr', '1\u00a0résultat'],
  [2, 'en', '2\u00a0results'],
])('le total filtré, à %i en %s, est aussi annoncé', async (n, langue, attendu) => {
  servir({ base: 9, total: n });

  const html = await rendre({ q: 'a' }, langue);

  expect(total(html)).toBe(attendu);
  expect(statut(html)).toBe(attendu);
});

test('demande les critères de forme valide', async () => {
  await rendre({
    q: ' ctn ',
    jeu: 'tekken-8',
    ville: 'Sèmè Kpodji',
    club: 'non-affilie',
    tri: 'anciennete',
    sens: 'desc',
    page: '2',
    vue: 'tableau',
    lettre: 'A',
  });

  expect(demandes).toHaveLength(1);
  expect(Object.fromEntries(new URL(demandes[0]!, 'http://api').searchParams)).toEqual({
    q: 'ctn',
    jeu: 'tekken-8',
    ville: 'Sèmè Kpodji',
    club: 'non-affilie',
    tri: 'anciennete',
    sens: 'desc',
    page: '2',
  });
});

test('une valeur inconnue ne laisse ni puce ni lien', async () => {
  const html = await rendre({ jeu: 'inconnu', ville: 'inconnue', club: 'oui', page: 'abc' });

  expect(puces(html)).toEqual([]);
  expect(total(html)).toBe('2\u00a0teams référencées');
  expect(liens(html).filter((href) => href.includes('inconnu'))).toEqual([]);
});

test('les puces, dans l’ordre, avec leurs liens de retrait et « Tout effacer »', async () => {
  const html = await rendre({
    club: 'affilie',
    departement: 'littoral',
    ville: 'Sèmè Kpodji',
    jeu: 'tekken-8',
    q: 'ct',
  });
  const [ville, reste] = ['ville=S%C3%A8m%C3%A8+Kpodji', 'departement=littoral&club=affilie'];

  expect(puces(html)).toEqual([
    ['«\u00a0ct\u00a0»', `/teams?jeu=tekken-8&${ville}&${reste}`],
    ['Tekken 8', `/teams?q=ct&${ville}&${reste}`],
    ['Sèmè Kpodji', `/teams?q=ct&jeu=tekken-8&${reste}`],
    ['Littoral', `/teams?q=ct&jeu=tekken-8&${ville}&club=affilie`],
    ['Affiliées à un club', `/teams?q=ct&jeu=tekken-8&${ville}&departement=littoral`],
    ['Tout effacer', '/teams'],
  ]);
});

test('« sans club » a sa puce, en anglais', async () => {
  expect(puces(await rendre({ club: 'non-affilie' }, 'en')).map(([libelle]) => libelle)).toEqual([
    'No club',
    'Clear all',
  ]);
});

test('le tri et la vue ne sont pas des puces', async () => {
  expect(puces(await rendre({ tri: 'anciennete', sens: 'desc', vue: 'tableau' }))).toEqual([]);
});

test('la recherche, les filtres, les quatre tris et la bascule, sans index', async () => {
  const html = await rendre();

  expect(html).toContain('placeholder="Nom ou tag"');
  expect(html).toContain('<option value="Sèmè Kpodji">Sèmè Kpodji</option>');
  expect(html).toContain('<option value="affilie">Affiliées à un club</option>');
  expect(html).toContain('Les plus récentes');
  expect(html).not.toContain('c-alphabet-index');
  expect(html.indexOf('c-view-switch')).toBeGreaterThan(html.indexOf('c-directory-filters'));
});

test('le tri choisi est porté par la liste et le tableau', async () => {
  const html = await rendre({ tri: 'anciennete', sens: 'desc', vue: 'tableau' });

  expect(html).toContain('Trier\u00a0: Les plus récentes');
  expect(html).toMatch(/<th[^>]*aria-sort="descending"/);
});

test('une page hors bornes montre celle que l’API rend', async () => {
  servir({ base: 14, total: 14, page: 2 });

  const html = await rendre({ page: '999' });

  expect(html).toContain('13–14 sur 14 teams');
  expect(html).toContain('aria-current="page">2</a>');
  expect(liens(html).filter((href) => href.includes('999'))).toEqual([]);
});

test.each([{}, { q: 'a', ville: 'Cotonou', page: '3' }])(
  'base vide avec %j : le titre et l’état vide seuls',
  async (p) => {
    servir({ base: 0, total: 0, teams: [], filtres: { jeux: [], villes: [], departements: [] } });

    const html = await rendre(p as Parametres);

    expect(html).toContain('<h2 class="c-empty-state__titre">Aucune team pour le moment</h2>');
    for (const absent of ['c-directory-filters', 'c-filter-chips', 'c-view-switch', 'c-pagination']) {
      expect(html).not.toContain(absent);
    }
    expect(total(html)).toBeUndefined();
  },
);

test.each([
  [{ q: 'zz' }, 'fr', 'Aucune team trouvée pour «\u00a0zz\u00a0»', '/teams', 'Tout effacer'],
  [{ club: 'affilie' }, 'fr', 'Aucune team trouvée', '/teams', 'Tout effacer'],
  [{ q: 'zz' }, 'en', 'No team found for “zz”', '/en/teams', 'Clear all'],
])('aucun résultat avec %j en %s', async (parametres, langue, titre, href, action) => {
  servir({ total: 0, teams: [] });

  const html = await rendre(parametres, langue);

  expect(html).toContain(`<h2 class="c-empty-state__titre">${titre}</h2>`);
  expect(html).toMatch(new RegExp(`<a href="${href}" class="c-button[^"]*">${action}</a>`));
  expect(html).toContain('c-directory-filters');
  for (const absent of ['c-team-directory', 'c-view-switch', 'c-pagination']) {
    expect(html).not.toContain(absent);
  }
});

test('une panne : pas d’indexation, un titre, et « Réessayer » garde les filtres', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  panne();

  const html = await rendre({ q: 'ct', ville: 'Sèmè Kpodji', tri: 'anciennete', vue: 'tableau', page: '2' });

  expect(html).toContain('<meta name="robots" content="noindex"/>');
  expect(html.match(/<h1[^>]*>Teams<\/h1>/g)).toHaveLength(1);
  expect(html).toContain('c-error-state');
  expect(liens(html)).toContain('/teams?q=ct&ville=S%C3%A8m%C3%A8+Kpodji&tri=anciennete&vue=tableau&page=2');
  expect(html).not.toContain('c-directory-filters');
});

test.each([
  ['fr', '/teams/cotonou-titans'],
  ['en', '/en/teams/cotonou-titans'],
])('liens vers les teams en %s, seulement registre ouvert', async (langue, fiche) => {
  expect(liens(await rendre({}, langue))).toContain(fiche);

  PAGES.teams.disponible = false;

  expect(liens(await rendre({}, langue)).filter((href) => href.includes('/teams/'))).toEqual([]);
});

test.each([
  [{}, 'cartes'],
  [{ vue: 'tableau' }, 'tableau'],
  [{ vue: 'liste' }, 'cartes'],
])('la vue de %j est %s, dans la liste et la bascule', async (parametres, vue) => {
  const html = await rendre(parametres);

  expect(html).toContain(`c-team-directory c-team-directory--${vue}`);
  const choisi = vue === 'cartes' ? 'Cartes' : 'Tableau';
  expect(html).toMatch(new RegExp(`aria-current="true">${choisi}</a>`));
});

test.each([
  ['fr', 'Les teams d’esport au Bénin, à la Fédération Béninoise des Sports Électroniques.', 'https://fbse.bj/teams'],
  ['en', 'Esports teams in Benin, listed by the Benin Esports Federation.', 'https://fbse.bj/en/teams'],
])('métadonnées en %s, sans demander l’annuaire nu', async (langue, description, canonique) => {
  expect(await generateMetadata(proprietes({}, langue))).toEqual({
    title: 'Teams',
    description,
    alternates: {
      canonical: canonique,
      languages: { fr: 'https://fbse.bj/teams', en: 'https://fbse.bj/en/teams', 'x-default': 'https://fbse.bj/teams' },
    },
  });
  expect(demandes).toEqual([]);
});

test.each([
  [{ page: '2' }, 2, 'https://fbse.bj/teams?page=2'],
  [{ tri: 'anciennete', sens: 'desc' }, 1, 'https://fbse.bj/teams?tri=anciennete&sens=desc'],
  [{ vue: 'tableau' }, 1, 'https://fbse.bj/teams'],
  [{ ville: 'inconnue' }, 1, 'https://fbse.bj/teams'],
])('%j reste indexable', async (parametres, page, canonique) => {
  servir({ page });

  const balises = await generateMetadata(proprietes(parametres));

  expect(balises.robots).toBeUndefined();
  expect(balises.alternates?.canonical).toBe(canonique);
});

test.each([
  [{ q: 'a' }, 'https://fbse.bj/teams?q=a'],
  [{ jeu: 'tekken-8', vue: 'tableau' }, 'https://fbse.bj/teams?jeu=tekken-8'],
  [{ ville: 'Cotonou' }, 'https://fbse.bj/teams?ville=Cotonou'],
  [{ departement: 'littoral' }, 'https://fbse.bj/teams?departement=littoral'],
  [{ club: 'affilie', tri: 'anciennete' }, 'https://fbse.bj/teams?club=affilie&tri=anciennete'],
])('%j n’est pas indexé', async (parametres, canonique) => {
  const balises = await generateMetadata(proprietes(parametres));

  expect(balises.robots).toEqual({ index: false, follow: false });
  expect(balises.alternates?.canonical).toBe(canonique);
});

test('en panne, les critères de forme valide comptent comme appliqués', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  panne();

  const balises = await generateMetadata(proprietes({ ville: 'inconnue' }));

  expect(balises.robots).toEqual({ index: false, follow: false });
});

test('langue inconnue : 404', async () => {
  await expect(rendre({}, 'de')).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404');
  await expect(generateMetadata(proprietes({}, 'de'))).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404');
});

const PAR_TOURNOIS = { tri: 'tournois', sens: 'desc' };

test('le tri par tournois joués est demandé à l’API, et la colonne le porte', async () => {
  const html = await rendre({ ...PAR_TOURNOIS, vue: 'tableau' });

  expect(demandes).toEqual(['/api/v1/teams?tri=tournois&sens=desc']);
  expect(html.match(/aria-sort/g)).toHaveLength(1);
  expect(html).toMatch(/aria-sort="descending"><a [^>]*>Tournois/);
  expect(html).toContain('Trier\u00a0: Le plus de tournois');
});

test.each([
  [
    'fr',
    [
      'Nom, A à Z',
      'Nom, Z à A',
      'Les plus anciennes',
      'Les plus récentes',
      'Le moins de tournois',
      'Le plus de tournois',
    ],
  ],
  ['en', ['Name, A to Z', 'Name, Z to A', 'Oldest first', 'Newest first', 'Fewest tournaments', 'Most tournaments']],
])('six choix de tri en %s', async (langue, libelles) => {
  const html = await rendre({}, langue);

  for (const libelle of libelles) expect(html).toContain(libelle);
});

test('les puces et les pages gardent le tri', async () => {
  servir({ base: 50, total: 50 });
  const html = await rendre({ ...PAR_TOURNOIS, jeu: 'tekken-8' });
  const gardes = liens(html).filter((href) => /[?&]page=/.test(href));

  expect(gardes.length).toBeGreaterThan(1);
  for (const href of gardes) expect(href).toContain('tri=tournois&sens=desc');
  expect(html).toContain('href="/teams?tri=tournois&sens=desc"');
});

test('l’adresse canonique garde le tri ; filtrée, la page n’est pas indexée', async () => {
  const nue = await generateMetadata(proprietes(PAR_TOURNOIS));

  expect(nue.alternates?.canonical).toBe('https://fbse.bj/teams?tri=tournois&sens=desc');
  const filtree = await generateMetadata(proprietes({ ...PAR_TOURNOIS, jeu: 'tekken-8' }));

  expect(filtree.robots).toMatchObject({ index: false });
});
