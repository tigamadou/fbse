import { createServer, type RequestListener, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { Textes } from '@/api/textes';
import type { Parametres } from '@/composants/FilterChips/adresse';
import { PAGES } from '@/config/navigation';
import { cibleFiche } from '@/fiches/registre';
import TextesOfficiels, { generateMetadata } from './page';

let serveur: Server;
let demandes: URL[];
let reponse: RequestListener;

const TEXTES: Textes = {
  total: 2,
  familles: [{ cle: 'statuts', total: 2 }],
  documents: ['Statuts', 'Récépissé'].map((titre) => ({
    famille: 'statuts',
    titre,
    langue: 'fr',
    version: '1.0',
    adopte_le: '2025-03-14',
    format: 'PDF',
    taille: 1000,
    langue_fichier: 'fr',
    adresse: '/media/fbse-statuts.pdf',
  })),
};

const DISPONIBLE = PAGES.federation.disponible;

beforeEach(async () => {
  demandes = [];
  reponse = (_, sortie) => sortie.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(TEXTES));
  serveur = createServer((requete, sortie) => {
    demandes.push(new URL(requete.url!, 'http://api'));
    reponse(requete, sortie);
  });
  await new Promise<void>((pret) => serveur.listen(0, '127.0.0.1', pret));
  vi.stubEnv('API_URL', `http://127.0.0.1:${(serveur.address() as AddressInfo).port}`);
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
  PAGES.federation.disponible = DISPONIBLE;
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
  renderToStaticMarkup(await TextesOfficiels(proprietes(parametres, langue))).replaceAll('&amp;', '&');
const statut = (html: string) => /<p class="u-sr-only" role="status">([^<]*)<\/p>/.exec(html)![1];

test('transmet à l’API les critères normalisés et la langue', async () => {
  await rendre({ famille: 'statuts', q: '  règlement ', tri: 'x' }, 'en');

  expect(demandes).toHaveLength(1);
  expect(demandes[0]!.pathname).toBe('/api/v1/federation/textes');
  expect(Object.fromEntries(demandes[0]!.searchParams)).toEqual({ famille: 'statuts', q: 'règlement', langue: 'en' });
});

test.each([
  ['fr', 'Textes officiels', '2 documents', '/federation/textes'],
  ['en', 'Official documents', '2 documents', '/en/federation/textes'],
])('montre le total de l’API en %s', async (langue, titre, total, adresse) => {
  const html = await rendre({}, langue);

  expect(html).toContain(`<main class="p-textes">`);
  expect(html).toContain(`<h1 class="p-textes__titre">${titre}</h1>`);
  expect(html).toContain(`<p class="p-textes__total">${total}</p>`);
  expect(html).toContain(`action="${adresse}"`);
  expect(html).toContain('class="c-document-list"');
});

test('annonce le total seulement avec un critère', async () => {
  expect(statut(await rendre())).toBe('');
  expect(statut(await rendre({ q: 'statuts' }))).toBe('2 documents');
  expect(statut(await rendre({ famille: 'statuts' }))).toBe('2 documents');
});

test('le fil d’Ariane ne lie La Fédération que si la page est disponible', async () => {
  const fil = async () => /<nav class="c-breadcrumb"[^>]*>(.*?)<\/nav>/.exec(await rendre({}, 'en'))![1]!;

  PAGES.federation.disponible = false;
  expect(await fil()).toContain('The Federation');
  expect(await fil()).not.toContain('<a ');

  PAGES.federation.disponible = true;
  expect(await fil()).toContain('<a class="c-breadcrumb__lien" href="/en/federation">The Federation</a>');
  expect(await fil()).toContain('aria-current="page">Official documents</span>');
});

test('panne : erreur, Réessayer vers la même recherche, non indexée', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  reponse = (_, sortie) => sortie.writeHead(500).end();

  const html = await rendre({ famille: 'statuts', q: 'fbse' });

  expect(html).toContain('<meta name="robots" content="noindex"/>');
  expect(html).toContain('Textes indisponibles');
  expect(html).toContain('href="/federation/textes?famille=statuts&q=fbse"');
  expect(html).not.toContain('p-textes__total');
  expect(html).not.toContain('c-document-list');
});

test('indexée sans critère, canonique /federation/textes, hreflang', async () => {
  const metadonnees = await generateMetadata(proprietes({ famille: 'xx' }, 'en'));

  expect(metadonnees).toMatchObject({
    title: 'Official documents',
    description: 'The official documents of the Benin Esports Federation.',
    alternates: {
      canonical: 'https://fbse.bj/en/federation/textes',
      languages: {
        fr: 'https://fbse.bj/federation/textes',
        en: 'https://fbse.bj/en/federation/textes',
      },
    },
  });
  expect(metadonnees).not.toHaveProperty('robots');
  expect(demandes).toEqual([]);
});

test.each([
  [{ famille: 'statuts' }, '?famille=statuts'],
  [{ q: 'charte' }, '?q=charte'],
])('non indexée avec %o', async (parametres, requete) => {
  expect(await generateMetadata(proprietes(parametres))).toMatchObject({
    alternates: { canonical: `https://fbse.bj/federation/textes${requete}` },
    robots: { index: false, follow: false },
  });
  expect(demandes).toEqual([]);
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(TextesOfficiels(proprietes({}, 'de'))).rejects.toMatchObject(introuvable);
  await expect(generateMetadata(proprietes({}, 'de'))).rejects.toMatchObject(introuvable);
});

test('le proxy lit l’état de la page', () => {
  expect(cibleFiche('/federation/textes')).toEqual({ api: '/api/v1/etats/federation/textes' });
});
