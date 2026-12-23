import { createServer, type RequestListener, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { Liste } from '@/api/actualites';
import type { ArticleResume } from '@/api/contenus';
import type { Parametres } from '@/composants/FilterChips/adresse';
import { adresseArticle } from './lien-article';
import Actualites, { generateMetadata } from './page';

// La fiche d'article n'existe pas encore : une adresse est forcée pour éprouver la forme avec lien
const fiche = vi.hoisted(() => ({ forcee: false }));
vi.mock('./lien-article', async (importOriginal) => {
  const original = await importOriginal<typeof import('./lien-article')>();
  return {
    adresseArticle: (langue: 'fr' | 'en', slug: string) =>
      fiche.forcee ? `/fiche/${slug}` : original.adresseArticle(langue, slug),
  };
});

let serveur: Server;
let demandes: URL[];
let reponse: RequestListener;

const article = (slug: string, autres: Partial<ArticleResume> = {}): ArticleResume => ({
  slug,
  categorie: 'competition',
  titre: `Titre ${slug}`,
  chapo: `Chapô ${slug}`,
  langue: 'fr',
  publie_le: '2026-10-02T09:00:00Z',
  minutes: 3,
  image: null,
  ...autres,
});
const IMAGE = {
  adresse: '/a.webp',
  largeur: 1200,
  hauteur: 750,
  partage: '/a.jpg',
  declinaisons: [{ largeur: 480, adresse: '/a-480.webp' }],
};
const SIX = ['un', 'deux', 'trois', 'quatre', 'cinq', 'six'].map((slug) => article(slug));
const VEDETTE = article('vedette', { categorie: 'selection', image: IMAGE });

const servir = (liste: Partial<Liste> = {}) => {
  const corps: Liste = { vedette: VEDETTE, articles: SIX, page: 1, par_page: 6, total: 20, ...liste };
  reponse = (_, sortie) => sortie.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(corps));
};

beforeEach(async () => {
  demandes = [];
  fiche.forcee = false;
  servir();
  serveur = createServer((requete, sortie) => {
    demandes.push(new URL(requete.url!, 'http://api'));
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
  renderToStaticMarkup(await Actualites(proprietes(parametres, langue))).replaceAll('&amp;', '&');

const VEDETTE_CLASSE = 'class="p-actualites__vedette"';
const hrefs = (html: string, classe: string) =>
  [...html.matchAll(new RegExp(`<a [^>]*class="${classe}"[^>]*>`, 'g'))].map(([a]) => /href="([^"]*)"/.exec(a)![1]);
const filtres = (html: string) => hrefs(html, 'c-category-filter__lien');

test('transmet à l’API les critères normalisés et la langue', async () => {
  await rendre({ categorie: 'institution', q: '  Bénin ', page: '2', tri: 'x' }, 'en');

  expect(Object.fromEntries(demandes[0]!.searchParams)).toEqual({
    categorie: 'institution',
    q: 'Bénin',
    page: '2',
    langue: 'en',
  });
});

test('grande image sur la première page sans filtre', async () => {
  const html = await rendre();

  expect(html).toContain(VEDETTE_CLASSE);
  expect(html).toMatch(/<h2 class="p-actualites__vedette-titre">Titre vedette<\/h2>/);
  expect(html).toContain('Chapô vedette');
  expect(html).toContain('Sélection nationale');
  expect(html).toContain('<time dateTime="2026-10-02T09:00:00Z">ven. 2 oct. 2026</time>');
  expect(html).toContain('sizes="(min-width: 1440px) 780px, (min-width: 768px) 55vw, calc(100vw - 40px)"');
  expect(html).toContain('loading="eager"');
  expect(html).toContain('fetchPriority="high"');
});

test.each([
  ['avec une catégorie', { categorie: 'selection' }, 1],
  ['avec une recherche', { q: 'coupe' }, 1],
  ['en page 2', { page: '2' }, 2],
])('aucune grande image %s, même si l’API en renvoie une', async (_nom, parametres, page) => {
  servir({ page });
  const html = await rendre(parametres);

  expect(html).not.toContain(VEDETTE_CLASSE);
  expect(html).not.toContain('Titre vedette');
  expect(html).toContain('Titre un');
});

test('une grande image sans photo garde sa place, sans balise img', async () => {
  servir({ vedette: article('vedette') });
  const html = await rendre();

  expect(html).toContain('<div class="p-actualites__vedette-media"></div>');
  expect(html).not.toContain('<img');
});

test('sans fiche, la grande image n’est pas un lien et n’invite pas à lire', async () => {
  const html = await rendre();

  expect(html).toContain(`<div ${VEDETTE_CLASSE}>`);
  expect(html).not.toContain('Lire l’article');
});

test('avec une fiche, toute la grande image est un seul lien', async () => {
  fiche.forcee = true;
  const html = await rendre();
  const bloc = /<a class="p-actualites__vedette" href="\/fiche\/vedette">(.*?)<\/a>/.exec(html)![1]!;

  expect(bloc).toContain('Titre vedette');
  expect(bloc).toContain('Lire l’article');
  expect(bloc).not.toContain('<a ');
});

test('les six articles sont là, une fois chacun, en variante ligne et au niveau 2', async () => {
  const html = await rendre();

  expect(html.match(/c-news-card--ligne/g)).toHaveLength(6);
  for (const { titre } of SIX) expect(html.split(`>${titre}</h2>`)).toHaveLength(2);
});

test('les liens des cartes sont ceux d’adresseArticle', async () => {
  const attendus = SIX.map(({ slug }) => adresseArticle('fr', slug)).filter(Boolean);
  expect(hrefs(await rendre(), 'c-news-card__lien')).toEqual(attendus);

  fiche.forcee = true;
  expect(hrefs(await rendre(), 'c-news-card__lien')).toEqual(SIX.map(({ slug }) => `/fiche/${slug}`));
});

test('les filtres, dans l’ordre ; un filtre garde q et retire page', async () => {
  servir({ page: 2 });
  const html = await rendre({ q: 'coupe', page: '2', categorie: 'institution' });

  expect(filtres(html)).toEqual([
    '/actualites?q=coupe',
    '/actualites?categorie=competition&q=coupe',
    '/actualites?categorie=institution&q=coupe',
    '/actualites?categorie=selection&q=coupe',
    '/actualites?categorie=communaute&q=coupe',
  ]);
  expect(html).toMatch(/<a [^>]*aria-current="true"[^>]*href="\/actualites\?categorie=institution&q=coupe"/);
  expect(html.match(/aria-current="true"/g)).toHaveLength(1);
});

test('sans filtre, « Toutes » est actif', async () => {
  expect(await rendre()).toMatch(/<a [^>]*aria-current="true"[^>]*href="\/actualites"/);
});

test('la recherche garde la catégorie, jamais la page, et reprend la saisie', async () => {
  const html = await rendre({ categorie: 'selection', q: 'coupe', page: '2' });
  const formulaire = /<form[^>]*role="search"[^>]*>.*?<\/form>/.exec(html)![0];

  expect(formulaire).toContain('action="/actualites"');
  expect(formulaire).toContain('<input type="hidden" name="categorie" value="selection"/>');
  expect(formulaire).not.toContain('name="page"');
  expect(formulaire).toContain('value="coupe"');
  expect(await rendre()).not.toContain('type="hidden"');
});

test('la pagination garde filtre et recherche, sans les paramètres inconnus', async () => {
  servir({ page: 2 });
  const html = await rendre({ categorie: 'selection', q: 'coupe', page: '2', tri: 'x' });

  expect(hrefs(html, 'c-pagination__case')).toContain('/actualites?categorie=selection&q=coupe&page=3');
  expect(hrefs(html, 'c-pagination__case')).toContain('/actualites?categorie=selection&q=coupe');
  expect(html).toContain('7–12 sur 20 articles');
});

test('les paramètres inconnus ne sont pas propagés', async () => {
  expect(await rendre({ tri: 'titre', utm_source: 'x' })).not.toMatch(/href="[^"]*(tri|utm_source)=/);
});

test('avec un critère, le nombre de résultats est annoncé ; sans critère, rien', async () => {
  const annonce = (texte: string) => `<p class="u-sr-only" role="status">${texte}</p>`;

  expect(await rendre({ q: 'coupe' })).toContain(annonce('20 résultats'));
  servir({ total: 1 });
  expect(await rendre({ categorie: 'selection' })).toContain(annonce('1 résultat'));
  servir({ total: 0, articles: [], vedette: null });
  expect(await rendre({ q: 'zzz' })).toContain(annonce('0 résultat'));
  servir();
  expect(await rendre()).toContain(annonce(''));
});

test('vide avec critère propose d’effacer', async () => {
  servir({ total: 0, articles: [], vedette: null });
  const html = await rendre({ q: 'zzz' }, 'en');

  expect(html).toContain('No articles found');
  expect(html).toMatch(/<a [^>]*href="\/en\/actualites"[^>]*>Clear filter and search<\/a>/);
  expect(html).not.toContain('c-pagination');
});

test('vide sans critère n’a pas d’action', async () => {
  servir({ total: 0, articles: [], vedette: null });
  const html = await rendre();
  const vide = /<div class="c-empty-state">.*?<\/div>/.exec(html)![0];

  expect(vide).toContain('Aucune actualité pour le moment');
  expect(vide).not.toContain('<a ');
});

test('vedette seule, sans état vide', async () => {
  servir({ total: 0, articles: [] });
  const html = await rendre();

  expect(html).toContain(VEDETTE_CLASSE);
  expect(html).not.toContain('c-empty-state');
  expect(html).not.toContain('c-news-card');
});

test('un article non traduit porte lang="fr" sous /en, grande image comprise', async () => {
  servir({ vedette: VEDETTE, articles: [article('traduit', { langue: 'en' }), article('brut')] });
  const html = await rendre({}, 'en');

  expect(html).toContain('<h2 class="p-actualites__vedette-titre" lang="fr">');
  expect(html).toContain('<p class="p-actualites__vedette-chapo" lang="fr">');
  expect(html).toContain('<h2 class="c-news-card__titre">Titre traduit</h2>');
  expect(html).toContain('<h2 class="c-news-card__titre" lang="fr">Titre brut</h2>');
});

test('un article dans la langue de la page n’ajoute aucun lang', async () => {
  expect(await rendre()).not.toContain('lang="');
});

test('panne : c-error-state et Réessayer vers la même recherche', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  reponse = (_, sortie) => sortie.writeHead(500).end();
  const html = await rendre({ categorie: 'selection', q: 'coupe', tri: 'x' });

  expect(html).toMatch(/<h1[^>]*>Actualités<\/h1>/);
  expect(html).toContain('Actualités indisponibles');
  expect(html).toMatch(/<a [^>]*href="\/actualites\?categorie=selection&q=coupe"[^>]*>Réessayer<\/a>/);
  expect(html).not.toContain('c-category-filter');
});

test.each([
  ['sans critère', {}],
  ['en page 2', { page: '2' }],
  ['avec un filtre', { categorie: 'selection' }],
])('en panne %s, la page demande à ne pas être indexée, en un seul appel', async (_nom, parametres) => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  reponse = (_, sortie) => sortie.writeHead(500).end();

  expect(await rendre(parametres)).toContain('<meta name="robots" content="noindex"/>');
  expect(demandes).toHaveLength(1);
});

test.each([
  ['sans critère', {}],
  ['en page 2', { page: '2' }],
])('la liste servie %s ne pose aucune règle d’indexation', async (_nom, parametres) => {
  expect(await rendre(parametres)).not.toContain('name="robots"');
});

test('liens préfixés /en', async () => {
  const html = await rendre({}, 'en');

  expect(html).toMatch(/<a [^>]*href="\/en"[^>]*>Home<\/a>/);
  expect(filtres(html)[1]).toBe('/en/actualites?categorie=competition');
  expect(html).toContain('action="/en/actualites"');
  expect(hrefs(html, 'c-pagination__case')).toContain('/en/actualites?page=2');
});

const meta = (parametres: Parametres = {}, langue = 'fr') => generateMetadata(proprietes(parametres, langue));

test('indexée sans critère, canonique /actualites, hreflang fr et en', async () => {
  const metadonnees = await meta({ tri: 'x' });

  expect(metadonnees).toMatchObject({
    title: 'Actualités',
    description: 'Les actualités de la Fédération Béninoise des Sports Électroniques.',
    alternates: {
      canonical: 'https://fbse.bj/actualites',
      languages: { fr: 'https://fbse.bj/actualites', en: 'https://fbse.bj/en/actualites' },
    },
  });
  expect(metadonnees.robots).toBeUndefined();
  expect(demandes).toEqual([]);
});

test.each([
  ['une catégorie', { categorie: 'selection' }, '?categorie=selection'],
  ['une recherche', { q: 'coupe' }, '?q=coupe'],
])('noindex avec %s', async (_nom, parametres, requete) => {
  expect(await meta(parametres)).toMatchObject({
    robots: { index: false, follow: false },
    alternates: { canonical: `https://fbse.bj/actualites${requete}` },
  });
});

test('canonique de la page 2, indexée', async () => {
  servir({ page: 2 });
  const metadonnees = await meta({ page: '2' }, 'en');

  expect(metadonnees.alternates!.canonical).toBe('https://fbse.bj/en/actualites?page=2');
  expect(metadonnees.robots).toBeUndefined();
});

test.each([
  ['à la dernière', 4, '?page=4'],
  ['à la première', 1, ''],
])('la page 999 est ramenée %s', async (_nom, page, requete) => {
  servir({ page });

  expect((await meta({ page: '999' })).alternates!.canonical).toBe(`https://fbse.bj/actualites${requete}`);
});

test('en panne, la canonique ne porte aucune page', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  reponse = (_, sortie) => sortie.writeHead(500).end();

  expect((await meta({ page: '2' })).alternates!.canonical).toBe('https://fbse.bj/actualites');
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(Actualites(proprietes({}, 'de'))).rejects.toMatchObject(introuvable);
  await expect(meta({}, 'de')).rejects.toMatchObject(introuvable);
});
