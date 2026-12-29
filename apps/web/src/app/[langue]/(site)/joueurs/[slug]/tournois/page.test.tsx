import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { TournoisJoues } from '@/api/tournois-joues';
import { PAGES } from '@/config/navigation';
import PageTournois, { generateMetadata } from './page';

const FICHE = { slug: 'kpakpato', pseudo: 'Kpakpato' };
const tournoi = (slug: string, nom: string) => ({
  slug,
  nom,
  langue: 'fr' as const,
  debut: '2026-11-14',
  fin: '2026-11-14',
  statut: 'termine' as const,
  jeux: [],
  team: null,
});
const JOUES: TournoisJoues = {
  base: 2,
  total: 2,
  page: 1,
  par_page: 20,
  tournois: [tournoi('b', 'Zèbre'), tournoi('a', 'Aigle')],
};

let serveur: Server;
let demandes: string[];
let fiche: { statut: number };
let joues: { statut: number; corps: TournoisJoues };

beforeEach(async () => {
  demandes = [];
  fiche = { statut: 200 };
  joues = { statut: 200, corps: JOUES };
  serveur = createServer((requete, sortie) => {
    demandes.push(requete.url!);
    const liste = requete.url!.includes('/tournois?');
    sortie
      .writeHead(liste ? joues.statut : fiche.statut, { 'Content-Type': 'application/json' })
      .end(JSON.stringify(liste ? joues.corps : FICHE));
  });
  await new Promise<void>((pret) => serveur.listen(0, '127.0.0.1', pret));
  vi.stubEnv('API_URL', `http://127.0.0.1:${(serveur.address() as AddressInfo).port}`);
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  serveur.closeAllConnections();
  serveur.close();
});

const proprietes = (parametres: Record<string, string> = {}, langue = 'fr') => ({
  params: Promise.resolve({ langue, slug: 'kpakpato' }),
  searchParams: Promise.resolve(parametres),
});
const rendre = async (parametres: Record<string, string> = {}, langue = 'fr') =>
  renderToStaticMarkup(await PageTournois(proprietes(parametres, langue))).replaceAll('&amp;', '&');

test('deux appels : la fiche et les tournois, dans la langue', async () => {
  await rendre({}, 'en');

  expect(demandes.sort()).toEqual([
    '/api/v1/joueurs/kpakpato/tournois?langue=en',
    '/api/v1/joueurs/kpakpato?langue=en',
  ]);
});

test.each([
  ['fr', '', 'Accueil', 'Joueurs', 'Tournois', 'Tournois de Kpakpato'],
  ['en', '/en', 'Home', 'Players', 'Tournaments', 'Kpakpato’s tournaments'],
])('en %s : un titre au nom, le fil, la liste dans l’ordre', async (langue, prefixe, accueil, annuaire, fil, titre) => {
  const html = await rendre({}, langue);

  expect([...html.matchAll(/<h1[^>]*>(.*?)<\/h1>/g)].map(([, h1]) => h1)).toEqual([titre.replace('’', '’')]);
  expect(html).toContain(`>${accueil}</a>`);
  expect(html).toContain(`href="${prefixe}/joueurs">${annuaire}</a>`);
  expect(html).toContain(`href="${prefixe}/joueurs/kpakpato">Kpakpato</a>`);
  expect(html).toContain(`aria-current="page">${fil}</span>`);
  expect(html.indexOf('Zèbre')).toBeGreaterThan(-1);
  expect(html.indexOf('Zèbre')).toBeLessThan(html.indexOf('Aigle'));
  expect(html).not.toContain('c-pagination__nav');
});

test('au-delà d’une page : les liens de pages, la première sans paramètre', async () => {
  joues.corps = { ...JOUES, total: 21, base: 21, page: 2 };

  const html = await rendre({ page: '2' });

  expect(demandes).toContain('/api/v1/joueurs/kpakpato/tournois?langue=fr&page=2');
  expect(html).toContain('href="/joueurs/kpakpato/tournois" aria-label="Page 1"');
  expect(html).toContain('href="/joueurs/kpakpato/tournois?page=2" aria-label="Page 2"');
});

test.each(['abc', '1', '-2', '0', '1e3'])('?page=%s : aucune page demandée', async (page) => {
  await rendre({ page });

  expect(demandes).toContain('/api/v1/joueurs/kpakpato/tournois?langue=fr');
});

test.each([
  ['fr', ''],
  ['en', '/en'],
])('en %s, les tournois ne sont liés qu’une fois leur page ouverte', async (langue, prefixe) => {
  const ouvert = PAGES.tournois.disponible;
  try {
    PAGES.tournois.disponible = false;
    const ferme = await rendre({}, langue);
    expect(ferme).toContain('Zèbre');
    expect(ferme).not.toContain(`href="${prefixe}/tournois/`);

    PAGES.tournois.disponible = true;
    expect(await rendre({}, langue)).toContain(`href="${prefixe}/tournois/b"`);
  } finally {
    PAGES.tournois.disponible = ouvert;
  }
});

test.each(['fiche', 'tournois'])('404 de la route « %s » : la page est introuvable', async (route) => {
  if (route === 'fiche') fiche.statut = 404;
  else joues.statut = 404;

  await expect(rendre()).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404');
  await expect(generateMetadata(proprietes())).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404');
});

test.each(['fiche', 'tournois'])(
  'panne de la route « %s » : non indexée, « Réessayer » garde la page',
  async (route) => {
    if (route === 'fiche') fiche.statut = 500;
    else joues.statut = 500;

    const html = await rendre({ page: '2' });

    expect(html).toContain('<meta name="robots" content="noindex"/>');
    expect(html.match(/<h1[^>]*>/g)).toHaveLength(1);
    expect(html).toContain('Tournois indisponibles');
    expect(html).toMatch(/<a [^>]*href="\/joueurs\/kpakpato\/tournois\?page=2"[^>]*>Réessayer<\/a>/);
    expect(Object.keys(await generateMetadata(proprietes()))).toEqual(['title']);
  },
);

test('en panne sans page demandée, « Réessayer » revient à la première', async () => {
  joues.statut = 500;

  expect(await rendre()).toMatch(/<a [^>]*href="\/joueurs\/kpakpato\/tournois"[^>]*>Réessayer<\/a>/);
});

test('aucun tournoi : un état vide, et la page n’est pas indexée', async () => {
  joues.corps = { ...JOUES, total: 0, base: 0, tournois: [] };

  const html = await rendre();

  expect(html).toContain('Aucun tournoi joué');
  expect(html).not.toContain('c-played-tournaments');
  expect(html).not.toContain('c-pagination');
  expect((await generateMetadata(proprietes())).robots).toMatchObject({ index: false });
});

test.each([
  [1, 'https://fbse.bj/joueurs/kpakpato/tournois'],
  [3, 'https://fbse.bj/joueurs/kpakpato/tournois?page=3'],
])('l’adresse canonique suit la page servie (%i), avec l’image du site', async (servie, canonique) => {
  joues.corps = { ...JOUES, total: 41, base: 41, page: servie };

  const balises = await generateMetadata(proprietes({ page: '999' }));

  expect(balises.title).toBe('Tournois de Kpakpato');
  expect(balises.description).toBe('Les tournois joués par Kpakpato.');
  expect(balises.alternates?.canonical).toBe(canonique);
  expect(balises.robots).toBeUndefined();
  expect(JSON.stringify(balises.openGraph?.images)).toContain('https://fbse.bj/partage/defaut.jpg');
});

test('langue inconnue : 404', async () => {
  await expect(rendre({}, 'de')).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404');
});

test('la team qui alignait le joueur a son lien', async () => {
  joues.corps = {
    ...JOUES,
    tournois: [{ ...tournoi('a', 'Aigle'), team: { slug: 'cotonou-titans', nom: 'Cotonou Titans', tag: 'CTN' } }],
  };

  expect(await rendre({}, 'en')).toContain('href="/en/teams/cotonou-titans"');
});

test('une page demandée trop loin : la page servie est la courante, pas la dernière', async () => {
  joues.corps = { ...JOUES, total: 41, base: 41, page: 2 };

  const html = await rendre({ page: '999' });

  expect(html).toMatch(/aria-label="Page 2" aria-current="page"/);
  expect(html).not.toMatch(/aria-label="Page 3" aria-current="page"/);
});
