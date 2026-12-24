import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { Article } from '@/api/actualites';
import type { ArticleResume } from '@/api/contenus';
import { PAGES } from '@/config/navigation';
import PageArticle, { generateMetadata } from './page';

const IMAGE = {
  adresse: '/media/a.webp',
  largeur: 1600,
  hauteur: 1000,
  partage: '/media/a.jpg',
  declinaisons: [{ largeur: 480, adresse: '/media/a-480.webp' }],
};
const resume = (slug: string): ArticleResume => ({
  slug,
  categorie: 'competition',
  titre: `Titre ${slug}`,
  chapo: `Chapô ${slug}`,
  langue: 'fr',
  publie_le: '2026-09-15T09:00:00Z',
  minutes: 2,
  image: null,
});
const ARTICLE: Article = {
  slug: 'la-selection',
  categorie: 'selection',
  titre: 'La sélection dévoilée',
  chapo: 'Quatre titulaires.',
  langue: 'fr',
  publie_le: '2026-10-02T09:00:00Z',
  minutes: 4,
  image: IMAGE,
  description_photo: 'Des joueurs devant leurs écrans.',
  legende: 'Le stage de septembre.',
  credit: 'FBSE',
  signature: 'Service communication FBSE',
  corps: [{ type: 'paragraphe', texte: [{ texte: 'La commission a publié la liste.' }] }],
  tournoi: {
    slug: 'open',
    nom: 'Open National',
    code: 'TK8',
    debut: '2026-10-10',
    lieu: 'Palais des Sports',
    langue: 'fr',
  },
  lies: [resume('un'), resume('deux')],
  lien: { prefixe: 'a', code: 'sel-tk' },
};
const LIEN = {
  prefixe: 'a',
  code: 'sel-tk',
  adresse_courte: 'https://fbse.bj/a/sel-tk',
  page: '/actualites/la-selection',
  titre: 'La sélection dévoilée',
  surtitre: '',
  langue: 'fr',
};

let serveur: Server;
let demandes: URL[];
let article: { statut: number; corps: Article };
let lien: { statut: number };

beforeEach(async () => {
  demandes = [];
  article = { statut: 200, corps: ARTICLE };
  lien = { statut: 200 };
  serveur = createServer((requete, sortie) => {
    const url = new URL(requete.url!, 'http://api');
    demandes.push(url);
    const estLien = url.pathname.startsWith('/api/v1/liens/');
    sortie
      .writeHead(estLien ? lien.statut : article.statut, { 'Content-Type': 'application/json' })
      .end(JSON.stringify(estLien ? { ...LIEN, langue: url.searchParams.get('langue') } : article.corps));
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
  PAGES.tournois.disponible = false;
});

const proprietes = (langue = 'fr', slug = 'la-selection') => ({ params: Promise.resolve({ langue, slug }) });
const rendre = async (langue = 'fr') =>
  renderToStaticMarkup(await PageArticle(proprietes(langue))).replaceAll('&amp;', '&');
const servir = (corps: Partial<Article>) => (article = { statut: 200, corps: { ...ARTICLE, ...corps } });
const balise = (html: string, classe: string) => new RegExp(`<[a-z0-9]+ [^>]*class="${classe}"[^>]*>`).exec(html)?.[0];

test('lit l’article et son lien court dans la langue de la page', async () => {
  await rendre('en');

  expect(demandes.map((url) => [url.pathname, url.searchParams.get('langue')])).toEqual([
    ['/api/v1/actualites/la-selection', 'en'],
    ['/api/v1/liens/a/sel-tk', 'en'],
  ]);
});

test('fil d’Ariane, catégorie, titre, chapô, signature, durée, photo, corps, partage et articles liés', async () => {
  const html = await rendre();

  expect(html).toMatch(/<main class="p-article"><nav class="c-breadcrumb"/);
  expect(html).toMatch(/<a [^>]*href="\/actualites"[^>]*>Actualités<\/a>/);
  expect(html).toMatch(/aria-current="page">Sélection nationale<\/span>/);
  expect(html).toContain('<span class="p-article__puce">Sélection nationale</span>');
  expect(html).toContain('<h1 class="p-article__titre">La sélection dévoilée</h1>');
  expect(html).toContain('<p class="p-article__chapo">Quatre titulaires.</p>');
  expect(html).toContain('<strong class="p-article__auteur">Service communication FBSE</strong>');
  expect(html).toContain('<time dateTime="2026-10-02T09:00:00Z">ven. 2 oct. 2026</time>');
  expect(html).toContain('<span class="p-article__lecture">4 min de lecture</span>');
  expect(html).toContain('<span class="p-article__court">4 min</span>');
  const photo = balise(html, 'c-photo')!;
  expect(photo).toContain('loading="eager"');
  expect(photo).toContain('fetchPriority="high"');
  expect(photo).toContain('sizes="(min-width: 1280px) 1200px, 100vw"');
  expect(photo).toContain('alt="Des joueurs devant leurs écrans."');
  expect(html).toContain('<figcaption>Le stage de septembre. © FBSE</figcaption>');
  expect(html).toContain('La commission a publié la liste.');
  expect(html).toContain('p-article__partage');
  expect(html).toMatch(/<h2 class="p-article__lies-titre">Articles liés<\/h2>/);
  expect(html.match(/c-news-card--liee/g)).toHaveLength(2);
  expect(html).toMatch(/<a class="c-news-card__lien" href="\/actualites\/un">Titre un<\/a>/);
  expect(html).not.toContain('lang="');
  expect(html).not.toContain('name="robots"');
});

test.each([
  ['la légende seule', { credit: '' }, '<figcaption>Le stage de septembre.</figcaption>'],
  ['le crédit seul', { legende: '' }, '<figcaption>© FBSE</figcaption>'],
])('sous la photo, %s', async (_nom, corps, attendu) => {
  servir(corps);

  expect(await rendre()).toContain(attendu);
});

test('sans légende ni crédit, ni figcaption ; sans description, une photo décorative ; sans signature, pas de nom', async () => {
  servir({ legende: '', credit: '', description_photo: '', signature: '' });
  const html = await rendre();

  expect(html).not.toContain('<figcaption');
  expect(balise(html, 'c-photo')).toContain('alt=""');
  expect(html).not.toContain('p-article__auteur');
});

test('sans photo : aucune figure de tête, image de partage au sigle', async () => {
  servir({ image: null });

  expect(await rendre()).not.toContain('<figure class="p-article__figure"');
  const { openGraph } = await generateMetadata(proprietes());
  expect(openGraph).toMatchObject({
    images: [{ url: 'https://fbse.bj/partage/defaut.jpg', alt: 'La sélection dévoilée' }],
  });
});

test('non traduit sous /en : mention, lang="fr" sur le titre, le chapô et le corps ; la date reste en anglais', async () => {
  const html = await rendre('en');

  expect(html).toContain('Available in French only');
  expect(html).toContain('<div lang="fr"><h1 class="p-article__titre">');
  expect(html).toContain('<p class="p-article__chapo" lang="fr">');
  expect(html).toContain('<div class="p-article__titre-bloc">');
  expect(html).toContain('<strong class="p-article__auteur" lang="fr">');
  expect(html).toContain('<figure class="p-article__figure" lang="fr">');
  expect(html).toContain('<div lang="fr"><div class="c-article-body">');
  expect(html).toContain('<time dateTime="2026-10-02T09:00:00Z">Fri, 2 Oct 2026</time>');
  expect(html).toContain('<span class="p-article__lecture">4 min read</span>');
});

test('traduit : ni mention ni lang', async () => {
  servir({
    langue: 'en',
    lies: [],
    tournoi: { ...ARTICLE.tournoi!, langue: 'en' },
  });
  const html = await rendre('en');

  expect(html).not.toContain('c-lang-notice');
  expect(html).not.toContain('lang="');
});

test('sans tournoi ni articles liés : aucun des deux blocs', async () => {
  servir({ tournoi: null, lies: [] });
  const html = await rendre();

  expect(html).not.toContain('p-article__tournoi');
  expect(html).not.toContain('p-article__lies');
});

test('page des tournois indisponible : aucun lien vers elle ; disponible : un lien', async () => {
  expect(await rendre()).toContain('<div class="p-article__tournoi">');

  PAGES.tournois.disponible = true;

  expect(await rendre()).toContain('<a class="p-article__tournoi" href="/tournois/open">');
});

test.each([404, 500])('lien court illisible (%s) : la page s’affiche sans partage', async (statut) => {
  lien = { statut };
  const html = await rendre();

  expect(html).toContain('<h1');
  expect(html).not.toContain('p-article__partage');
  expect(html).not.toContain('<dialog');
});

test('métadonnées : canonique, chapô, image de partage absolue et sa description', async () => {
  expect(await generateMetadata(proprietes('en'))).toMatchObject({
    title: 'La sélection dévoilée',
    description: 'Quatre titulaires.',
    alternates: { canonical: 'https://fbse.bj/en/actualites/la-selection' },
    openGraph: {
      type: 'article',
      locale: 'fr_FR',
      publishedTime: '2026-10-02T09:00:00Z',
      images: [{ url: 'https://fbse.bj/media/a.jpg', alt: 'Des joueurs devant leurs écrans.' }],
    },
    twitter: { card: 'summary_large_image' },
  });
});

test.each([404, 410])('article absent après le contrôle du proxy (%s) : notFound', async (statut) => {
  article = { statut, corps: ARTICLE };
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(PageArticle(proprietes())).rejects.toMatchObject(introuvable);
  await expect(generateMetadata(proprietes())).rejects.toMatchObject(introuvable);
});

test('en panne : titre, message, « Réessayer » vers la même adresse, et pas d’indexation', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  article = { statut: 500, corps: ARTICLE };
  const html = await rendre('en');

  expect(html).toMatch(/<h1[^>]*>News<\/h1>/);
  expect(html).toContain('<meta name="robots" content="noindex"/>');
  expect(html).toMatch(/<a [^>]*href="\/en\/actualites\/la-selection"[^>]*>Try again<\/a>/);
});

test.each([
  ['fr', 'Actualités'],
  ['en', 'News'],
])('en panne (%s) : le document garde un titre, sans rien d’autre dans les métadonnées', async (langue, title) => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  article = { statut: 500, corps: ARTICLE };

  // L'indexation reste l'affaire de la balise posée par la page
  expect(await generateMetadata(proprietes(langue))).toEqual({ title });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(PageArticle(proprietes('de'))).rejects.toMatchObject(introuvable);
  await expect(generateMetadata(proprietes('de'))).rejects.toMatchObject(introuvable);
  expect(demandes).toEqual([]);
});
