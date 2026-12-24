import { createServer, type RequestListener, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { Accueil as Donnees, ArticleResume } from '@/api/contenus';
import Layout from '../layout';
import Accueil, { dynamic, generateMetadata } from './page';

vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
}));

const params = (langue: string) => Promise.resolve({ langue });
const NOM = { fr: 'Fédération Béninoise des Sports Électroniques', en: 'Benin Esports Federation' };

let serveur: Server;
let demandes: string[];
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

const vide = (): Donnees => ({
  carrousel: [],
  actualites: [],
  chiffres: [],
  tournois: [],
  jeux: [],
  communautes: [],
  associations: [],
  partenaires: [],
});

const servir = (donnees: Partial<Donnees>) => {
  reponse = (_, sortie) =>
    sortie.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify({ ...vide(), ...donnees }));
};

const enPanne = () => {
  reponse = (_, sortie) => sortie.writeHead(500, { 'Content-Type': 'application/json' }).end('{}');
};

beforeEach(async () => {
  demandes = [];
  servir({});
  serveur = createServer((requete, sortie) => {
    demandes.push(requete.url!);
    reponse(requete, sortie);
  });
  await new Promise<void>((pret) => serveur.listen(0, '127.0.0.1', pret));
  vi.stubEnv('API_URL', `http://127.0.0.1:${(serveur.address() as AddressInfo).port}`);
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
  vi.unstubAllEnvs();
  serveur.closeAllConnections();
  serveur.close();
});

const rendrePage = async (langue: string) => renderToStaticMarkup(await Accueil({ params: params(langue) }));
const rendre = async (langue: string) =>
  renderToStaticMarkup(await Layout({ params: params(langue), children: await Accueil({ params: params(langue) }) }));

const titres = (html: string, niveau: 1 | 2 | 3) =>
  [...html.matchAll(new RegExp(`<h${niveau}[^>]*>(.*?)</h${niveau}>`, 'gs'))].map(([, texte]) => texte);

function verifierPanne(html: string, langue: 'fr' | 'en') {
  const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));

  expect(main.match(/<h1[^>]*>/g)).toHaveLength(1);
  expect(main).toContain(`<h1 class="c-hero-carousel__titre">${NOM[langue]}</h1>`);
  expect(titres(main, 2)).toEqual([langue === 'fr' ? 'Pourquoi nous rejoindre' : 'Why join us']);
  const message = main.indexOf(
    langue === 'fr'
      ? 'Les actualités et les compétitions ne s’affichent pas pour le moment.'
      : 'News and competitions are not available right now.',
  );
  expect(message).toBeGreaterThan(main.indexOf('</h1>'));
  expect(message).toBeLessThan(main.indexOf('c-join-benefits'));
  // Une panne n'interdit pas l'indexation de l'accueil
  expect(html).not.toContain('noindex');
}

test.each(['fr', 'en'] as const)('API injoignable : présentation, message et avantages seulement (%s)', async (l) => {
  vi.stubEnv('API_URL', 'http://127.0.0.1:1');

  const html = await rendre(l);

  expect(html).toContain(`<html lang="${l}">`);
  verifierPanne(html, l);
});

test('la page reste lisible quand l’API répond 500', async () => {
  enPanne();

  verifierPanne(await rendre('fr'), 'fr');
});

test('l’API répond : aucun message de panne, et la langue est transmise', async () => {
  const html = await rendrePage('en');

  expect(demandes).toEqual(['/api/v1/accueil?langue=en']);
  // React place le préchargement de la photo prioritaire avant « main »
  expect(html).toContain('<main class="p-accueil">');
  expect(html).not.toContain('p-accueil__panne');
});

test('avec des articles, le h1 est unique et caché visuellement', async () => {
  servir({ carrousel: [article('un'), article('deux')] });

  const html = await rendrePage('fr');

  expect(html.match(/<h1[^>]*>/g)).toEqual(['<h1 class="u-sr-only">']);
  expect(titres(html, 1)).toEqual([NOM.fr]);
});

test('elle est rendue à chaque visite', () => {
  expect(dynamic).toBe('force-dynamic');
});

test.each([
  ['fr', 'https://fbse.bj/', NOM.fr],
  ['en', 'https://fbse.bj/en', NOM.en],
])('métadonnées en %s, sans appel à l’API ni type « article »', async (langue, canonique, description) => {
  vi.stubEnv('API_URL', 'http://127.0.0.1:1');

  const metadonnees = await generateMetadata({ params: params(langue) });

  expect(metadonnees).toMatchObject({ title: 'FBSE', description, alternates: { canonical: canonique } });
  expect(metadonnees.openGraph).toBeUndefined();
  expect(metadonnees.robots).toBeUndefined();
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(Layout({ params: params('inconnu.png'), children: null })).rejects.toMatchObject(introuvable);
  await expect(generateMetadata({ params: params('de') })).rejects.toMatchObject(introuvable);
  await expect(Accueil({ params: params('de') })).rejects.toMatchObject(introuvable);
});
