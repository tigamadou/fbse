import { createServer, type RequestListener, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { AnnuaireLieux, LigneLieu } from '@/api/lieux';
import type { Parametres } from '@/composants/FilterChips/adresse';
import { PAGES } from '@/config/navigation';
import PageLieux, { generateMetadata } from './page';

vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  useRouter: () => ({ push: vi.fn() }),
}));

let serveur: Server;
let demandes: string[];
let reponse: RequestListener;

const ligneLieu = (slug: string, nom: string): LigneLieu => ({
  slug,
  nom,
  ville: 'Cotonou',
  departement: { cle: 'littoral', nom: 'Littoral' },
  capacite: 80,
  postes: 24,
  tournois: 0,
  photo: null,
});

const annuaire = (autres: Partial<AnnuaireLieux> = {}): AnnuaireLieux => ({
  base: 2,
  total: 2,
  page: 1,
  par_page: 12,
  departements: 2,
  lieux: [ligneLieu('cyber-akpakpa', 'Cyber Akpakpa'), ligneLieu('salle-pahou', 'Salle Pahou')],
  filtres: {
    departements: [{ cle: 'littoral', nom: 'Littoral' }],
    villes: ['Cotonou', 'Sèmè Kpodji'],
    equipements: ['pc', 'consoles', 'inconnu-ici'],
  },
  ...autres,
});

const servir = (autres: Partial<AnnuaireLieux> = {}) => {
  reponse = (_, sortie) =>
    sortie.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(annuaire(autres)));
};
const panne = () => {
  reponse = (_, sortie) => sortie.writeHead(500).end();
};

const DISPONIBLE = PAGES.lieux.disponible;

beforeEach(async () => {
  demandes = [];
  servir();
  // Registre posé fermé : les pages des lieux se lient entre elles sans le consulter
  PAGES.lieux.disponible = false;
  serveur = createServer((requete, sortie) => {
    demandes.push(requete.url!);
    reponse(requete, sortie);
  });
  await new Promise<void>((pret) => serveur.listen(0, '127.0.0.1', pret));
  vi.stubEnv('API_URL', `http://127.0.0.1:${(serveur.address() as AddressInfo).port}`);
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  PAGES.lieux.disponible = DISPONIBLE;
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
  renderToStaticMarkup(await PageLieux(proprietes(parametres, langue))).replaceAll('&amp;', '&');

const liens = (html: string) => [...html.matchAll(/ href="([^"]*)"/g)].map(([, href]) => href!);
const total = (html: string) => /<p class="p-lieux__total">(.*?)<\/p>/.exec(html)?.[1];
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
const demandees = () => Object.fromEntries(new URL(demandes[0]!, 'http://api').searchParams);

test.each([
  ['fr', 'Accueil', '/', 'Lieux'],
  ['en', 'Home', '/en', 'Venues'],
])('un titre, le fil et la demande de l’annuaire nu en %s', async (langue, accueil, racine, titre) => {
  const html = await rendre({}, langue);

  expect(html.match(/<h1[^>]*>/g)).toHaveLength(1);
  expect(html).toContain(`<h1 class="p-lieux__titre">${titre}</h1>`);
  expect(html).toContain('<main class="p-lieux">');
  expect(html).toContain(`<a class="c-breadcrumb__lien" href="${racine}">${accueil}</a>`);
  expect(html).toContain(`<span class="c-breadcrumb__texte" aria-current="page">${titre}</span>`);
  expect(demandes).toEqual([`/api/v1/lieux?langue=${langue}`]);
  expect(statut(html)).toBe('');
});

test.each([
  ['fr', 1, '1\u00a0lieu', '1\u00a0département'],
  ['fr', 2, '2\u00a0lieux', '2\u00a0départements'],
  ['en', 1, '1\u00a0venue', '1\u00a0department'],
  ['en', 2, '2\u00a0venues', '2\u00a0departments'],
])('le total sans filtre en %s, à %i', async (langue, n, lieux, departements) => {
  servir({ base: n, total: n, departements: n });

  expect(total(await rendre({}, langue))).toBe(`<span>${lieux}</span><span>${departements}</span>`);
});

test.each([
  [1, 'fr', '1\u00a0résultat'],
  [2, 'en', '2\u00a0results'],
])('le total filtré, à %i en %s, est aussi annoncé', async (n, langue, attendu) => {
  servir({ base: 9, total: n });

  const html = await rendre({ q: 'a' }, langue);

  expect(total(html)).toBe(attendu);
  expect(statut(html)).toBe(attendu);
});

test('demande les critères de forme valide, avec la langue', async () => {
  await rendre(
    { q: ' cy ', ville: 'Sèmè Kpodji', capacite: '300', equipement: 'pc', tri: 'nom', sens: 'desc', page: '2' },
    'en',
  );

  expect(demandes).toHaveLength(1);
  expect(demandees()).toEqual({
    q: 'cy',
    ville: 'Sèmè Kpodji',
    capacite: '300',
    equipement: 'pc',
    tri: 'nom',
    page: '2',
    langue: 'en',
  });
});

test('une valeur inconnue ne laisse ni puce ni lien', async () => {
  const parametres = { departement: 'inconnu', capacite: '7', equipement: 'zz', page: 'abc' };

  const html = await rendre(parametres);

  expect(puces(html)).toEqual([]);
  expect(total(html)).toContain('2\u00a0lieux');
  expect(liens(html).filter((href) => /inconnu|zz/.test(href))).toEqual([]);
  expect((await generateMetadata(proprietes(parametres))).robots).toBeUndefined();
});

test('les puces, dans l’ordre, avec leurs liens de retrait et « Tout effacer »', async () => {
  const html = await rendre({ equipement: 'pc', capacite: '100', ville: 'Cotonou', departement: 'littoral', q: 'cy' });
  const [q, dep, ville, cap, eq] = [
    'q=cy',
    'departement=littoral',
    'ville=Cotonou',
    'capacite=100',
    'equipement=pc',
  ] as const;

  expect(puces(html)).toEqual([
    ['«\u00a0cy\u00a0»', `/lieux?${[dep, ville, cap, eq].join('&')}`],
    ['Littoral', `/lieux?${[q, ville, cap, eq].join('&')}`],
    ['Cotonou', `/lieux?${[q, dep, cap, eq].join('&')}`],
    ['Au moins 100\u00a0places', `/lieux?${[q, dep, ville, eq].join('&')}`],
    ['PC', `/lieux?${[q, dep, ville, cap].join('&')}`],
    ['Tout effacer', '/lieux'],
  ]);
});

test('la recherche et les filtres, sans bascule, index ni équipement sans libellé', async () => {
  const html = await rendre();

  expect(html).toContain('placeholder="Nom du lieu"');
  expect(html).toContain('<option value="littoral">Littoral</option>');
  expect(html).toContain('<option value="Sèmè Kpodji">Sèmè Kpodji</option>');
  expect(html).toContain('<option value="1000">Au moins 1\u202f000\u00a0places</option>');
  expect(html).toContain('<option value="consoles">Consoles</option>');
  expect(html).not.toContain('inconnu-ici');
  expect(html).not.toContain('c-view-switch');
  expect(html).not.toContain('c-alphabet-index');
  expect(puces(await rendre({ equipement: 'inconnu-ici' }))).toEqual([]);
});

test('un équipement proposé par l’API mais sans libellé filtre quand même, sans puce ni index', async () => {
  // Témoin : un équipement libellé a sa puce
  expect(puces(await rendre({ equipement: 'pc' }))).not.toEqual([]);
  servir({ base: 9, total: 1 });
  demandes = [];
  const parametres = { equipement: 'inconnu-ici' };

  const html = await rendre(parametres);

  expect(demandees()).toEqual({ equipement: 'inconnu-ici', langue: 'fr' });
  expect(total(html)).toBe('1\u00a0résultat');
  expect(statut(html)).toBe('1\u00a0résultat');
  expect(puces(html)).toEqual([]);
  const meta = await generateMetadata(proprietes(parametres));
  expect(meta.robots).toEqual({ index: false, follow: false });
  expect(meta.alternates?.canonical).toBe('https://fbse.bj/lieux?equipement=inconnu-ici');
});

test.each([
  [{}, 'Tournois accueillis'],
  [{ tri: 'nom' }, 'Nom, A à Z'],
])('avec %j, le tri courant est « %s »', async (parametres, libelle) => {
  const html = await rendre(parametres as Parametres);

  expect(html).toContain(`Trier\u00a0: ${libelle}`);
  expect(puces(html)).toEqual([]);
});

test('le tri par nom ne s’écrit pas avec « sens » dans les pages', async () => {
  servir({ base: 14, total: 14 });

  const pages = liens(await rendre({ tri: 'nom' })).filter((href) => href.includes('page=2'));

  expect(pages.length).toBeGreaterThan(0);
  expect(pages.filter((href) => href.includes('sens'))).toEqual([]);
});

test('une page hors bornes montre celle que l’API rend', async () => {
  servir({ base: 14, total: 14, page: 2 });

  const html = await rendre({ page: '999' });

  expect(html).toContain('13–14 sur 14 lieux');
  expect(html).toContain('aria-current="page">2</a>');
  expect(liens(html).filter((href) => href.includes('999'))).toEqual([]);
});

test.each([{}, { q: 'a', ville: 'Cotonou', page: '3' }])(
  'base vide avec %j : le titre et l’état vide seuls',
  async (parametres) => {
    servir({ base: 0, total: 0, departements: 0, lieux: [] });

    const html = await rendre(parametres as Parametres);

    expect(html).toContain('<h2 class="c-empty-state__titre">Aucun lieu pour le moment</h2>');
    for (const absent of ['c-directory-filters', 'c-filter-chips', 'c-pagination', 'c-venue-directory']) {
      expect(html).not.toContain(absent);
    }
    expect(total(html)).toBeUndefined();
    expect(statut(html)).toBe('');
  },
);

test.each([
  [{ q: 'zzzz' }, 'fr', 'Aucun lieu trouvé pour «\u00a0zzzz\u00a0»', '/lieux'],
  [{ capacite: '1000' }, 'en', 'No venue found', '/en/lieux'],
])('aucun résultat avec %j en %s : filtres, puces et un lien qui efface tout', async (p, langue, titre, href) => {
  servir({ total: 0, lieux: [] });

  const html = await rendre(p as Parametres, langue);

  expect(html).toContain(`<h2 class="c-empty-state__titre">${titre}</h2>`);
  expect(html).toContain(`href="${href}"`);
  expect(html).toContain('c-directory-filters');
  expect(puces(html).length).toBeGreaterThan(0);
  expect(html).not.toContain('c-venue-directory');
  expect(html).not.toContain('c-pagination');
});

test.each([
  ['fr', '/lieux?ville=Cotonou', 'Annuaire indisponible'],
  ['en', '/en/lieux?ville=Cotonou', 'Directory unavailable'],
])('panne en %s : un titre, « Réessayer » garde les critères, rien à indexer', async (langue, href, titre) => {
  panne();

  const html = await rendre({ ville: 'Cotonou' }, langue);

  expect(html.match(/<h1[^>]*>/g)).toHaveLength(1);
  expect(html).toContain('<meta name="robots" content="noindex"/>');
  expect(html).toContain(titre);
  expect(html).toContain(`href="${href}"`);
  expect(total(html)).toBeUndefined();
});

test.each([
  ['fr', '/lieux/'],
  ['en', '/en/lieux/'],
])('les cartes mènent aux fiches en %s, registre fermé, et vers aucun autre annuaire', async (langue, base) => {
  const html = await rendre({}, langue);

  expect(liens(html)).toContain(`${base}cyber-akpakpa`);
  expect(liens(html)).toContain(`${base}salle-pahou`);
  expect(liens(html).filter((href) => /\/(communautes|associations)/.test(href))).toEqual([]);
});

test.each([
  ['fr', 'https://fbse.bj/lieux', 'Lieux', 'Les salles et cybers où jouer au Bénin'],
  ['en', 'https://fbse.bj/en/lieux', 'Venues', 'Places to play esports in Benin'],
])('métadonnées de l’annuaire nu en %s, sans rien demander', async (langue, canonique, titre, debut) => {
  const meta = await generateMetadata(proprietes({}, langue));

  expect(demandes).toEqual([]);
  expect(meta.title).toBe(titre);
  expect(meta.description).toMatch(new RegExp(`^${debut}`));
  expect(meta.alternates).toEqual({
    canonical: canonique,
    languages: {
      fr: 'https://fbse.bj/lieux',
      en: 'https://fbse.bj/en/lieux',
      'x-default': 'https://fbse.bj/lieux',
    },
  });
  expect(meta.robots).toBeUndefined();
  expect(meta.openGraph?.images).toEqual([
    { url: 'https://fbse.bj/partage/defaut.jpg', width: 1200, height: 630, type: 'image/jpeg', alt: titre },
  ]);
});

test.each([
  [{ page: '2' }, '/lieux?page=2', 2],
  [{ tri: 'nom', sens: 'desc' }, '/lieux?tri=nom', 1],
  [{ ville: 'inconnue' }, '/lieux', 1],
  [{ page: '999' }, '/lieux?page=2', 2],
])('avec %j, la page reste indexable et canonique sur %s', async (parametres, chemin, page) => {
  servir({ base: 14, total: 14, page });

  const meta = await generateMetadata(proprietes(parametres as Parametres));

  expect(meta.robots).toBeUndefined();
  expect(meta.alternates?.canonical).toBe(`https://fbse.bj${chemin}`);
});

test.each([
  [{ q: 'a' }, '/lieux?q=a'],
  [{ departement: 'littoral' }, '/lieux?departement=littoral'],
  [{ ville: 'Cotonou' }, '/lieux?ville=Cotonou'],
  [{ capacite: '300' }, '/lieux?capacite=300'],
  [{ equipement: 'pc', tri: 'nom' }, '/lieux?equipement=pc&tri=nom'],
])('avec %j, la page n’est pas indexée et garde ses critères', async (parametres, chemin) => {
  const meta = await generateMetadata(proprietes(parametres as Parametres));

  expect(meta.robots).toEqual({ index: false, follow: false });
  expect(meta.alternates?.canonical).toBe(`https://fbse.bj${chemin}`);
});

test('en panne, les critères de forme valide comptent comme appliqués', async () => {
  panne();

  const meta = await generateMetadata(proprietes({ ville: 'inconnue' }));

  expect(meta.robots).toEqual({ index: false, follow: false });
});

test('une langue inconnue donne 404', async () => {
  await expect(rendre({}, 'de')).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404');
  await expect(generateMetadata(proprietes({}, 'de'))).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404');
});
