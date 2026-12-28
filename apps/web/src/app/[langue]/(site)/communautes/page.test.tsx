import { createServer, type RequestListener, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { AnnuaireCommunautes, LigneCommunaute } from '@/api/communautes';
import type { Parametres } from '@/composants/FilterChips/adresse';
import { PAGES } from '@/config/navigation';
import PageCommunautes, { generateMetadata } from './page';

vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  useRouter: () => ({ push: vi.fn() }),
}));

let serveur: Server;
let demandes: string[];
let reponse: RequestListener;

const communaute = (slug: string, nom: string): LigneCommunaute => ({
  slug,
  nom,
  sigle: 'ABC',
  jeux: [],
  ville: 'Cotonou',
  departement: { cle: 'littoral', nom: 'Littoral' },
  type: 'joueurs',
  membres: 3,
  plateformes: [{ service: 'wa', nom: 'WhatsApp' }],
  lien: { prefixe: 'k', code: 'abc' },
});

const annuaire = (autres: Partial<AnnuaireCommunautes> = {}): AnnuaireCommunautes => ({
  base: 2,
  total: 2,
  page: 1,
  par_page: 12,
  membres: 460,
  departements: 2,
  communautes: [communaute('tekken-cotonou', 'Tekken Cotonou'), communaute('fgc', 'FGC')],
  filtres: {
    jeux: [{ slug: 'tekken-8', nom: 'Tekken 8', code: 'TK8' }],
    villes: ['Cotonou', 'Sèmè Kpodji'],
    departements: [{ cle: 'littoral', nom: 'Littoral' }],
  },
  ...autres,
});

const servir = (autres: Partial<AnnuaireCommunautes> = {}) => {
  reponse = (_, sortie) =>
    sortie.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(annuaire(autres)));
};
const VIDE = { base: 0, total: 0, membres: 0, departements: 0, communautes: [] };

const CONTACT = PAGES.contact.disponible;
const COMMUNAUTES = PAGES.communautes.disponible;

beforeEach(async () => {
  demandes = [];
  servir();
  PAGES.contact.disponible = true;
  serveur = createServer((requete, sortie) => {
    demandes.push(requete.url!);
    reponse(requete, sortie);
  });
  await new Promise<void>((pret) => serveur.listen(0, '127.0.0.1', pret));
  vi.stubEnv('API_URL', `http://127.0.0.1:${(serveur.address() as AddressInfo).port}`);
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
  PAGES.contact.disponible = CONTACT;
  PAGES.communautes.disponible = COMMUNAUTES;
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
  renderToStaticMarkup(await PageCommunautes(proprietes(parametres, langue))).replaceAll('&amp;', '&');

const liens = (html: string) => [...html.matchAll(/ href="([^"]*)"/g)].map(([, href]) => href!);
const total = (html: string) => /<p class="p-communautes__total">(.*?)<\/p>/.exec(html)?.[1];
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

test('un titre, le fil, l’introduction et la demande de l’annuaire nu', async () => {
  const html = await rendre();

  expect(html.match(/<h1[^>]*>Communautés<\/h1>/g)).toHaveLength(1);
  expect(html).toContain('<main class="p-communautes">');
  expect(html).toContain('<a class="c-breadcrumb__lien" href="/">Accueil</a>');
  expect(html).toContain('<span class="c-breadcrumb__texte" aria-current="page">Communautés</span>');
  expect(html).toContain('Trouvez un groupe près de chez vous');
  expect(demandes).toEqual(['/api/v1/communautes']);
  expect(statut(html)).toBe('');
});

test.each([
  ['fr', 1, '1\u00a0communauté · 1\u00a0membre déclaré · 1\u00a0département'],
  ['fr', 3240, '3\u202f240\u00a0communautés · 3\u202f240\u00a0membres déclarés · 3\u202f240\u00a0départements'],
  ['en', 1, '1\u00a0community · 1\u00a0declared member · 1\u00a0department'],
  ['en', 3240, '3,240\u00a0communities · 3,240\u00a0declared members · 3,240\u00a0departments'],
])('l’en-tête porte trois totaux exacts, en %s à %i', async (langue, n, attendu) => {
  servir({ base: n, total: n, membres: n, departements: n });

  expect(total(await rendre({}, langue))).toBe(attendu);
});

test('une partie nulle disparaît avec son séparateur', async () => {
  servir({ membres: 0, departements: 0 });
  expect(total(await rendre())).toBe('2\u00a0communautés');

  servir({ membres: 0 });
  expect(total(await rendre())).toBe('2\u00a0communautés · 2\u00a0départements');
});

test.each([
  [1, 'fr', '1\u00a0résultat'],
  [2, 'en', '2\u00a0results'],
])('filtré, l’en-tête dit et annonce le nombre de résultats (%i, %s)', async (n, langue, attendu) => {
  servir({ base: 9, total: n });

  const html = await rendre({ q: 'a' }, langue);

  expect(total(html)).toBe(attendu);
  expect(statut(html)).toBe(attendu);
});

test('demande les critères de forme valide, jamais « sens »', async () => {
  await rendre({
    q: ' tkc ',
    jeu: 'tekken-8',
    ville: 'Sèmè Kpodji',
    departement: 'littoral',
    type: 'feminine',
    tri: 'nom',
    sens: 'desc',
    page: '2',
  });

  expect(demandes).toHaveLength(1);
  expect(Object.fromEntries(new URL(demandes[0]!, 'http://api').searchParams)).toEqual({
    q: 'tkc',
    jeu: 'tekken-8',
    ville: 'Sèmè Kpodji',
    departement: 'littoral',
    type: 'feminine',
    tri: 'nom',
    page: '2',
  });
});

test('une valeur inconnue ne laisse ni puce ni lien', async () => {
  const html = await rendre({ jeu: 'inconnu', type: 'x', ville: 'inconnue' });

  expect(puces(html)).toEqual([]);
  expect(total(html)).toContain('communautés');
  expect(liens(html).filter((href) => href.includes('inconnu'))).toEqual([]);
});

test('les puces, dans l’ordre, avec leurs liens de retrait et « Tout effacer »', async () => {
  const html = await rendre({ type: 'scolaire', departement: 'littoral', ville: 'Cotonou', jeu: 'tekken-8', q: 'tk' });

  expect(puces(html)).toEqual([
    ['«\u00a0tk\u00a0»', '/communautes?jeu=tekken-8&ville=Cotonou&departement=littoral&type=scolaire'],
    ['Tekken 8', '/communautes?q=tk&ville=Cotonou&departement=littoral&type=scolaire'],
    ['Cotonou', '/communautes?q=tk&jeu=tekken-8&departement=littoral&type=scolaire'],
    ['Littoral', '/communautes?q=tk&jeu=tekken-8&ville=Cotonou&type=scolaire'],
    ['Scolaire et universitaire', '/communautes?q=tk&jeu=tekken-8&ville=Cotonou&departement=littoral'],
    ['Tout effacer', '/communautes'],
  ]);
});

test('la recherche, les quatre filtres et les deux tris, « Membres » par défaut', async () => {
  const html = await rendre();

  expect(html).toContain('placeholder="Nom ou sigle"');
  expect(html).toContain(
    '<option value="" selected="">Tous les types</option><option value="joueurs">Joueurs</option>',
  );
  expect(html).toContain('<option value="Sèmè Kpodji">Sèmè Kpodji</option>');
  expect([...html.matchAll(/<select[^>]*name="([^"]*)"/g)].map(([, nom]) => nom)).toEqual([
    'jeu',
    'ville',
    'departement',
    'type',
  ]);
  expect(html).toMatch(/href="\/communautes\?tri=membres&sens=desc" aria-current="true">Membres<\/a>/);
});

test('« ?tri=nom » désigne « Nom, A à Z »', async () => {
  const html = await rendre({ tri: 'nom' });

  expect(html).toMatch(/aria-current="true">Nom, A à Z<\/a>/);
  expect(puces(html)).toEqual([]);
});

test.each([
  ['fr', '/communautes/tekken-cotonou'],
  ['en', '/en/communautes/tekken-cotonou'],
])('les cartes mènent aux fiches en %s, registre fermé', async (langue, fiche) => {
  PAGES.communautes.disponible = false;

  expect(liens(await rendre({}, langue))).toContain(fiche);
});

test.each([
  ['fr', '/contact?objet=referencement', 'Référencer ma communauté'],
  ['en', '/en/contact?objet=referencement', 'List my community'],
])('« Référencer » mène au contact en %s, absent s’il est fermé', async (langue, href, libelle) => {
  expect(await rendre({}, langue)).toMatch(
    new RegExp(`<a href="${href.replace('?', '\\?')}" class="c-button[^"]*">${libelle}</a>`),
  );

  PAGES.contact.disponible = false;

  expect(await rendre({}, langue)).not.toContain(libelle);
});

test('une page hors bornes montre celle que l’API rend', async () => {
  servir({ base: 14, total: 14, page: 2 });

  const html = await rendre({ page: '999' });

  expect(html).toContain('13–14 sur 14 communautés');
  expect(html).toContain('aria-current="page">2</a>');
  expect(liens(html).filter((href) => href.includes('999'))).toEqual([]);
});

test.each([{}, { q: 'a', ville: 'Cotonou', page: '3' }])('base vide avec %j : titre et état vide seuls', async (p) => {
  servir({ ...VIDE, filtres: { jeux: [], villes: [], departements: [] } });

  const html = await rendre(p as Parametres);

  expect(html).toContain('<h2 class="c-empty-state__titre">Aucune communauté pour le moment</h2>');
  for (const absent of ['c-directory-filters', 'c-filter-chips', 'c-pagination', 'referencement', '__total']) {
    expect(html).not.toContain(absent);
  }
});

test.each([
  [{ q: 'zz' }, 'fr', 'Aucune communauté trouvée pour «\u00a0zz\u00a0»', '/communautes', 'Tout effacer'],
  [{ type: 'scolaire' }, 'fr', 'Aucune communauté trouvée', '/communautes', 'Tout effacer'],
  [{ q: 'zz' }, 'en', 'No community found for “zz”', '/en/communautes', 'Clear all'],
])('aucun résultat avec %j en %s', async (parametres, langue, titre, href, action) => {
  servir({ total: 0, communautes: [] });

  const html = await rendre(parametres, langue);

  expect(html).toContain(`<h2 class="c-empty-state__titre">${titre}</h2>`);
  expect(html).toMatch(new RegExp(`<a href="${href}" class="c-button[^"]*">${action}</a>`));
  expect(html).toContain('c-directory-filters');
  expect(html).not.toContain('c-community-directory');
  expect(html).not.toContain('c-pagination');
});

test('une panne : pas d’indexation, un titre, et « Réessayer » garde les filtres', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  reponse = (_, sortie) => sortie.writeHead(500).end();

  const html = await rendre({ q: 'tk', ville: 'Sèmè Kpodji', tri: 'nom', page: '2' });

  expect(html).toContain('<meta name="robots" content="noindex"/>');
  expect(html.match(/<h1[^>]*>Communautés<\/h1>/g)).toHaveLength(1);
  expect(html).toContain('Annuaire indisponible');
  expect(liens(html)).toContain('/communautes?q=tk&ville=S%C3%A8m%C3%A8+Kpodji&tri=nom&page=2');
  expect(html).not.toContain('c-directory-filters');
});

test.each([
  ['fr', 'Communautés', 'Les communautés d’esport au Bénin, et comment les rejoindre.', 'https://fbse.bj/communautes'],
  ['en', 'Communities', 'Esports communities in Benin, and how to join them.', 'https://fbse.bj/en/communautes'],
])('métadonnées en %s, sans demander l’annuaire nu', async (langue, titre, description, canonique) => {
  expect(await generateMetadata(proprietes({}, langue))).toEqual({
    title: titre,
    description,
    alternates: {
      canonical: canonique,
      languages: {
        fr: 'https://fbse.bj/communautes',
        en: 'https://fbse.bj/en/communautes',
        'x-default': 'https://fbse.bj/communautes',
      },
    },
  });
  expect(demandes).toEqual([]);
});

test.each([
  [{ q: 'a' }],
  [{ jeu: 'tekken-8' }],
  [{ ville: 'Cotonou' }],
  [{ departement: 'littoral' }],
  [{ type: 'joueurs' }],
])('un annuaire cherché ou filtré (%j) n’est pas indexé', async (parametres) => {
  expect((await generateMetadata(proprietes(parametres))).robots).toEqual({ index: false, follow: false });
});

test.each<[Parametres, string]>([
  [{ tri: 'nom' }, '/communautes?tri=nom'],
  [{ jeu: 'inconnu', type: 'x' }, '/communautes'],
])('%j reste indexable, à l’adresse %s', async (parametres, chemin) => {
  const metadonnees = await generateMetadata(proprietes(parametres));

  expect(metadonnees.robots).toBeUndefined();
  expect(metadonnees.alternates?.canonical).toBe(`https://fbse.bj${chemin}`);
});

test('la canonique garde le tri et la page servie', async () => {
  servir({ base: 14, total: 14, page: 2 });

  const metadonnees = await generateMetadata(proprietes({ tri: 'nom', page: '9' }));

  expect(metadonnees.alternates?.canonical).toBe('https://fbse.bj/communautes?tri=nom&page=2');
});

test('en panne, les métadonnées gardent les critères demandés', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  reponse = (_, sortie) => sortie.writeHead(500).end();

  expect((await generateMetadata(proprietes({ q: 'a' }))).robots).toEqual({ index: false, follow: false });
});

test('une langue inconnue : 404', async () => {
  await expect(PageCommunautes(proprietes({}, 'xx'))).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404');
  await expect(generateMetadata(proprietes({}, 'xx'))).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404');
});
