import { createServer, type RequestListener, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { AnnuaireJoueurs, LigneJoueur } from '@/api/annuaires';
import type { Parametres } from '@/composants/FilterChips/adresse';
import { PAGES } from '@/config/navigation';
import PageJoueurs, { generateMetadata } from './page';

vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  useRouter: () => ({ push: vi.fn() }),
}));

let serveur: Server;
let demandes: string[];
let reponse: RequestListener;

const joueur = (slug: string, pseudo: string): LigneJoueur => ({
  slug,
  pseudo,
  nom: null,
  image: null,
  departement: null,
  teams: [],
  jeux: [],
  tournois: 0,
});

const annuaire = (autres: Partial<AnnuaireJoueurs> = {}): AnnuaireJoueurs => ({
  base: 2,
  total: 2,
  page: 1,
  par_page: 20,
  joueurs: [joueur('kpakpato', 'Kpakpato'), joueur('sena', 'Sèna')],
  lettres: ['K', 'S'],
  filtres: {
    jeux: [{ slug: 'tekken-8', nom: 'Tekken 8', code: 'TK8' }],
    departements: [{ cle: 'littoral', nom: 'Littoral' }],
    teams: [{ slug: 'cotonou-titans', nom: 'Cotonou Titans', tag: 'CTN' }],
  },
  ...autres,
});

const servir = (autres: Partial<AnnuaireJoueurs> = {}) => {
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
  renderToStaticMarkup(await PageJoueurs(proprietes(parametres, langue))).replaceAll('&amp;', '&');

const liens = (html: string) => [...html.matchAll(/ href="([^"]*)"/g)].map(([, href]) => href!);
const total = (html: string) => /<p class="p-joueurs__total">(.*?)<\/p>/.exec(html)?.[1];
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

  expect(html.match(/<h1[^>]*>Joueurs<\/h1>/g)).toHaveLength(1);
  expect(html).toContain('<main class="p-joueurs">');
  expect(html).toContain('aria-label="Fil d’Ariane"');
  expect(html).toContain('<a class="c-breadcrumb__lien" href="/">Accueil</a>');
  expect(html).toContain('<span class="c-breadcrumb__texte" aria-current="page">Joueurs</span>');
  expect(demandes).toEqual(['/api/v1/joueurs']);
  expect(statut(html)).toBe('');
});

test.each([
  [1, 'fr', '1\u00a0joueur référencé'],
  [2, 'fr', '2\u00a0joueurs référencés'],
  [1, 'en', '1\u00a0player listed'],
  [2, 'en', '2\u00a0players listed'],
])('le total sans filtre, à %i en %s', async (n, langue, attendu) => {
  servir({ base: n, total: n });

  expect(total(await rendre({}, langue))).toBe(attendu);
});

test.each([
  [0, 'fr', '0\u00a0résultat'],
  [1, 'fr', '1\u00a0résultat'],
  [2, 'fr', '2\u00a0résultats'],
  [0, 'en', '0\u00a0results'],
  [1, 'en', '1\u00a0result'],
])('le total filtré, à %i en %s, est aussi annoncé', async (n, langue, attendu) => {
  servir({ base: 9, total: n });

  const html = await rendre({ q: 'a' }, langue);

  expect(total(html)).toBe(attendu);
  expect(statut(html)).toBe(attendu);
});

test('demande les critères de forme valide', async () => {
  await rendre({ q: ' sè ', jeu: 'tekken-8', lettre: 'S', sens: 'desc', page: '2', vue: 'cartes', x: '1' });

  expect(demandes).toHaveLength(1);
  expect(Object.fromEntries(new URL(demandes[0]!, 'http://api').searchParams)).toEqual({
    q: 'sè',
    jeu: 'tekken-8',
    lettre: 'S',
    sens: 'desc',
    page: '2',
  });
});

test('une valeur inconnue ne laisse ni puce ni lien', async () => {
  const html = await rendre({ jeu: 'inconnu', lettre: 'zz', page: 'abc' });

  expect(puces(html)).toEqual([]);
  expect(html).not.toContain('c-filter-chips');
  expect(total(html)).toBe('2\u00a0joueurs référencés');
  expect(liens(html).filter((href) => href.includes('inconnu'))).toEqual([]);
});

test('les puces, dans l’ordre, avec leurs liens de retrait et « Tout effacer »', async () => {
  const html = await rendre({ jeu: 'tekken-8', q: 'sé', lettre: 'S' });

  expect(puces(html)).toEqual([
    ['«\u00a0sé\u00a0»', '/joueurs?jeu=tekken-8&lettre=S'],
    ['Tekken 8', '/joueurs?q=s%C3%A9&lettre=S'],
    ['Lettre S', '/joueurs?q=s%C3%A9&jeu=tekken-8'],
    ['Tout effacer', '/joueurs'],
  ]);
});

test('département, team et « autres caractères » ont leur puce, en anglais', async () => {
  const html = await rendre({ departement: 'littoral', team: 'cotonou-titans', lettre: '#' }, 'en');

  expect(puces(html).map(([libelle]) => libelle)).toEqual([
    'Littoral',
    '[CTN] Cotonou Titans',
    'Other characters',
    'Clear all',
  ]);
});

test('le tri et la vue ne sont pas des puces', async () => {
  expect(puces(await rendre({ sens: 'desc', vue: 'cartes' }))).toEqual([]);
});

test('les filtres, l’index avant la liste, et la bascule', async () => {
  const html = await rendre();

  expect(html).toContain('c-directory-filters');
  expect(html).toContain('<option value="cotonou-titans">Cotonou Titans</option>');
  expect(html).toContain('Pseudo, Z à A');
  expect(html.indexOf('c-view-switch')).toBeGreaterThan(html.indexOf('c-directory-filters'));
  expect(html.indexOf('p-joueurs__resultats')).toBeGreaterThan(-1);
  expect(html.indexOf('c-alphabet-index')).toBeGreaterThan(html.indexOf('p-joueurs__resultats'));
  expect(html.indexOf('c-player-directory')).toBeGreaterThan(html.indexOf('c-alphabet-index'));
});

test('une page hors bornes montre celle que l’API rend', async () => {
  servir({ base: 30, total: 30, page: 2 });

  const html = await rendre({ page: '999' });

  expect(html).toContain('21–30 sur 30 joueurs');
  expect(html).toContain('aria-current="page">2</a>');
  expect(liens(html).filter((href) => href.includes('999'))).toEqual([]);
});

test.each([{}, { q: 'a', jeu: 'tekken-8', page: '3' }])(
  'base vide avec %j : le titre et l’état vide seuls',
  async (p) => {
    servir({ base: 0, total: 0, joueurs: [], lettres: [], filtres: { jeux: [], departements: [], teams: [] } });

    const html = await rendre(p as Parametres);

    expect(html).toContain('<h2 class="c-empty-state__titre">Aucun joueur pour le moment</h2>');
    for (const absent of [
      'c-directory-filters',
      'c-alphabet-index',
      'c-filter-chips',
      'c-view-switch',
      'c-pagination',
    ]) {
      expect(html).not.toContain(absent);
    }
    expect(total(html)).toBeUndefined();
    expect(statut(html)).toBe('');
  },
);

test.each([
  [{ q: 'zz' }, 'fr', 'Aucun joueur trouvé pour «\u00a0zz\u00a0»', '/joueurs', 'Tout effacer'],
  [{ lettre: 'Z' }, 'fr', 'Aucun joueur trouvé', '/joueurs', 'Tout effacer'],
  [{ q: 'zz' }, 'en', 'No player found for “zz”', '/en/joueurs', 'Clear all'],
])('aucun résultat avec %j en %s', async (parametres, langue, titre, href, action) => {
  servir({ total: 0, joueurs: [], lettres: [] });

  const html = await rendre(parametres, langue);

  expect(html).toContain(`<h2 class="c-empty-state__titre">${titre}</h2>`);
  expect(html).toMatch(new RegExp(`<a href="${href}" class="c-button[^"]*">${action}</a>`));
  expect(html).toContain('c-directory-filters');
  expect(html).toContain('c-filter-chips');
  for (const absent of ['c-player-directory', 'c-view-switch', 'c-pagination']) {
    expect(html).not.toContain(absent);
  }
});

test('une panne : pas d’indexation, un titre, et « Réessayer » garde les filtres', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  panne();

  const html = await rendre({ q: 'sé', jeu: 'tekken-8', vue: 'cartes', page: '2' });

  expect(html).toContain('<meta name="robots" content="noindex"/>');
  expect(html.match(/<h1[^>]*>Joueurs<\/h1>/g)).toHaveLength(1);
  expect(html).toContain('c-error-state');
  expect(html).toContain('Annuaire indisponible');
  expect(liens(html)).toContain('/joueurs?q=s%C3%A9&jeu=tekken-8&vue=cartes&page=2');
  expect(html).not.toContain('c-directory-filters');
});

test.each([
  ['fr', '/joueurs/kpakpato'],
  ['en', '/en/joueurs/kpakpato'],
])('liens vers les profils en %s, seulement registre ouvert', async (langue, profil) => {
  expect(liens(await rendre({}, langue))).toContain(profil);

  PAGES.joueurs.disponible = false;

  expect(liens(await rendre({}, langue)).filter((href) => href.includes('/joueurs/'))).toEqual([]);
});

test.each([
  [{}, 'tableau'],
  [{ vue: 'cartes' }, 'cartes'],
  [{ vue: 'liste' }, 'tableau'],
])('la vue de %j est %s, dans la liste et la bascule', async (parametres, vue) => {
  const html = await rendre(parametres);

  expect(html).toContain(`c-player-directory c-player-directory--${vue}`);
  const choisi = vue === 'cartes' ? 'Cartes' : 'Tableau';
  expect(html).toMatch(new RegExp(`aria-current="true">${choisi}</a>`));
});

test.each([
  [
    'fr',
    'Joueurs',
    'Les joueurs d’esport au Bénin, à la Fédération Béninoise des Sports Électroniques.',
    'https://fbse.bj/joueurs',
  ],
  ['en', 'Players', 'Esports players in Benin, listed by the Benin Esports Federation.', 'https://fbse.bj/en/joueurs'],
])('métadonnées en %s, sans demander l’annuaire nu', async (langue, titre, description, canonique) => {
  expect(await generateMetadata(proprietes({}, langue))).toEqual({
    title: titre,
    description,
    alternates: {
      canonical: canonique,
      languages: {
        fr: 'https://fbse.bj/joueurs',
        en: 'https://fbse.bj/en/joueurs',
        'x-default': 'https://fbse.bj/joueurs',
      },
    },
  });
  expect(demandes).toEqual([]);
});

test.each([
  [{ page: '2' }, 2, 'https://fbse.bj/joueurs?page=2'],
  [{ sens: 'desc' }, 1, 'https://fbse.bj/joueurs?sens=desc'],
  [{ vue: 'cartes' }, 1, 'https://fbse.bj/joueurs'],
  [{ jeu: 'inconnu' }, 1, 'https://fbse.bj/joueurs'],
  [{ page: '999' }, 2, 'https://fbse.bj/joueurs?page=2'],
])('%j reste indexable', async (parametres, page, canonique) => {
  servir({ page });

  const balises = await generateMetadata(proprietes(parametres));

  expect(balises.robots).toBeUndefined();
  expect(balises.alternates?.canonical).toBe(canonique);
});

test.each([
  [{ q: 'a' }, 'https://fbse.bj/joueurs?q=a'],
  [{ jeu: 'tekken-8', vue: 'cartes' }, 'https://fbse.bj/joueurs?jeu=tekken-8'],
  [{ departement: 'littoral' }, 'https://fbse.bj/joueurs?departement=littoral'],
  [{ team: 'cotonou-titans' }, 'https://fbse.bj/joueurs?team=cotonou-titans'],
  [{ lettre: 'A', sens: 'desc' }, 'https://fbse.bj/joueurs?lettre=A&sens=desc'],
])('%j n’est pas indexé', async (parametres, canonique) => {
  const balises = await generateMetadata(proprietes(parametres));

  expect(balises.robots).toEqual({ index: false, follow: false });
  expect(balises.alternates?.canonical).toBe(canonique);
});

test('en panne, les critères de forme valide comptent comme appliqués', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  panne();

  const balises = await generateMetadata(proprietes({ jeu: 'inconnu' }));

  expect(balises.robots).toEqual({ index: false, follow: false });
  expect(balises.alternates?.canonical).toBe('https://fbse.bj/joueurs?jeu=inconnu');
});

test('langue inconnue : 404', async () => {
  await expect(rendre({}, 'de')).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404');
  await expect(generateMetadata(proprietes({}, 'de'))).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404');
});

test.each([
  ['fr', 'Pseudo ou nom'],
  ['en', 'Nickname or name'],
])('en %s, le champ de recherche s’appelle « %s »', async (langue, libelle) => {
  expect(await rendre({}, langue)).toContain(libelle);
});

const PAR_TOURNOIS = { tri: 'tournois', sens: 'desc' };

test('le tri par tournois joués est demandé à l’API, et la colonne le porte', async () => {
  const html = await rendre(PAR_TOURNOIS);

  expect(demandes).toEqual(['/api/v1/joueurs?tri=tournois&sens=desc']);
  expect(html.match(/aria-sort/g)).toHaveLength(1);
  expect(html).toMatch(/aria-sort="descending"><a [^>]*>Tournois individuels</);
  expect(html).toContain('Trier\u00a0: Le plus de tournois individuels');
});

test.each([
  ['fr', ['Pseudo, A à Z', 'Pseudo, Z à A', 'Le moins de tournois individuels', 'Le plus de tournois individuels']],
  ['en', ['Nickname, A to Z', 'Nickname, Z to A', 'Fewest solo tournaments', 'Most solo tournaments']],
])('quatre choix de tri en %s', async (langue, libelles) => {
  const html = await rendre({}, langue);

  for (const libelle of libelles) expect(html).toContain(libelle);
});

test('les puces, l’index et les pages gardent le tri', async () => {
  servir({ base: 50, total: 50 });
  const html = await rendre({ ...PAR_TOURNOIS, jeu: 'tekken-8' });
  const gardes = liens(html).filter((href) => /[?&](lettre|page)=/.test(href));

  expect(gardes.length).toBeGreaterThan(2);
  for (const href of gardes) expect(href).toContain('tri=tournois&sens=desc');
  // La puce du jeu et « Tout effacer » : le tri n’en a pas
  expect(puces(html)).toHaveLength(2);
  expect(html).toContain('href="/joueurs?tri=tournois&sens=desc"');
});

test('l’adresse canonique garde le tri ; filtrée, la page n’est pas indexée', async () => {
  const nue = await generateMetadata(proprietes(PAR_TOURNOIS));

  expect(nue.alternates?.canonical).toBe('https://fbse.bj/joueurs?tri=tournois&sens=desc');
  const filtree = await generateMetadata(proprietes({ ...PAR_TOURNOIS, jeu: 'tekken-8' }));

  expect(filtree.robots).toMatchObject({ index: false });
});
