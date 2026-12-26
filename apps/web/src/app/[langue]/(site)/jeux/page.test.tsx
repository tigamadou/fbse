import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { JeuResume } from '@/api/jeux';
import { PAGES } from '@/config/navigation';
import PageJeux, { generateMetadata } from './page';

const LOGO = { adresse: '/media/logo.webp', largeur: 400, hauteur: 400, partage: '/media/logo.jpg', declinaisons: [] };

const jeu = (rang: number, champs: Partial<JeuResume> = {}): JeuResume => ({
  slug: `jeu-${rang}`,
  nom: `Jeu ${rang}`,
  code: `J${rang}`,
  editeur: 'Studio',
  genre: 'Combat',
  langue: 'fr',
  format: '1v1',
  plateformes: ['PC'],
  logo: null,
  tournois: 0,
  joueurs: 0,
  ...champs,
});

let serveur: Server;
let demandes: string[];
let reponse: { statut: number; jeux: JeuResume[] };

beforeEach(async () => {
  demandes = [];
  reponse = { statut: 200, jeux: [jeu(1)] };
  serveur = createServer((requete, sortie) => {
    demandes.push(requete.url!);
    const langue = new URL(requete.url!, 'http://api').searchParams.get('langue');
    // Sans traduction voulue par le test, la langue demandée est servie
    const jeux = reponse.jeux.map((j) => ({ ...j, langue: j.langue === 'en' ? langue : j.langue }));
    sortie.writeHead(reponse.statut, { 'Content-Type': 'application/json' }).end(JSON.stringify({ jeux }));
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

const proprietes = (langue: string) => ({ params: Promise.resolve({ langue }) });
const rendre = async (langue = 'fr') => renderToStaticMarkup(await PageJeux(proprietes(langue)));
const compte = (html: string, motif: RegExp) => (html.match(motif) ?? []).length;

test.each([
  ['fr', 'Les jeux officiels', 'Accueil', 'href="/"', 'Jeux'],
  ['en', 'Official games', 'Home', 'href="/en"', 'Games'],
])('un seul h1, le fil d’Ariane et l’introduction (%s)', async (langue, titre, accueil, lien, courante) => {
  const html = await rendre(langue);

  expect(compte(html, /<h1/g)).toBe(1);
  expect(html).toContain(`>${titre}</h1>`);
  expect(html).toContain(`${lien}>${accueil}</a>`);
  expect(html).toContain(`aria-current="page">${courante}</span>`);
  expect(html).toContain('p-jeux__introduction');
  expect(demandes).toEqual([`/api/v1/jeux?langue=${langue}`]);
});

test('aucun jeu : l’état vide, sans liste', async () => {
  reponse.jeux = [];

  const html = await rendre();

  expect(html).toContain('c-empty-state');
  expect(html).toContain('Aucun jeu officiel pour le moment.');
  expect(html).not.toContain('p-jeux__grille');
});

test.each([1, 7])('%i jeux : autant de cartes, dans l’ordre reçu', async (nombre) => {
  reponse.jeux = Array.from({ length: nombre }, (_, i) => jeu(nombre - i));

  const html = await rendre();

  expect(html).not.toContain('c-empty-state');
  expect([...html.matchAll(/<h2 class="c-game-card__titre">(?:<a[^>]*>)?([^<]*)/g)].map(([, nom]) => nom)).toEqual(
    reponse.jeux.map(({ nom }) => nom),
  );
});

test.each([
  ['fr', '/jeux/jeu-1'],
  ['en', '/en/jeux/jeu-1'],
])('registre ouvert : la carte mène à la page du jeu (%s)', async (langue, adresse) => {
  vi.spyOn(PAGES.jeux, 'disponible', 'get').mockReturnValue(true);

  expect(await rendre(langue)).toContain(`<a class="c-game-card__lien" href="${adresse}">`);
});

test('la carte compte les joueurs reçus', async () => {
  reponse.jeux = [jeu(1, { joueurs: 3 })];

  expect(await rendre()).toContain('<b>3</b> joueurs');
});

test('registre fermé : aucun lien de jeu', async () => {
  vi.spyOn(PAGES.jeux, 'disponible', 'get').mockReturnValue(false);

  expect(await rendre()).not.toMatch(/href="\/jeux\/|c-game-card__lien/);
});

test('seuls les logos des deux premières cartes sont chargés sans différer', async () => {
  reponse.jeux = [1, 2, 3, 4].map((rang) => jeu(rang, { logo: LOGO }));

  const html = await rendre();

  expect([...html.matchAll(/<img[^>]*loading="(eager|lazy)"/g)].map(([, mode]) => mode)).toEqual([
    'eager',
    'eager',
    'lazy',
    'lazy',
  ]);
});

test('un genre resté en français sous /en : une seule mention de langue', async () => {
  reponse.jeux = [jeu(1), jeu(2)];

  expect(compte(await rendre('en'), /c-lang-notice/g)).toBe(1);
});

test.each(['fr', 'en'])('aucune mention de langue quand la langue demandée est servie (%s)', async (langue) => {
  reponse.jeux = [jeu(1, { langue: langue as JeuResume['langue'] })];

  expect(await rendre(langue)).not.toContain('c-lang-notice');
});

test.each([
  ['fr', 'href="/jeux"', 'Jeux indisponibles'],
  ['en', 'href="/en/jeux"', 'Games unavailable'],
])('panne : non indexée, « Réessayer » vers la liste, titre présent (%s)', async (langue, lien, panne) => {
  reponse.statut = 500;

  const html = await rendre(langue);

  expect(html).toContain('<meta name="robots" content="noindex"/>');
  expect(html).toContain('c-error-state');
  expect(html).toContain(lien);
  expect(html).toContain(panne);
  expect(compte(html, /<h1/g)).toBe(1);
});

test.each([
  ['fr', 'Jeux officiels', 'https://fbse.bj/jeux'],
  ['en', 'Official games', 'https://fbse.bj/en/jeux'],
])('métadonnées sans demande à l’API (%s)', async (langue, titre, canonique) => {
  const metadonnees = await generateMetadata(proprietes(langue));

  expect(metadonnees).toMatchObject({
    title: titre,
    description: expect.any(String),
    alternates: {
      canonical: canonique,
      languages: { fr: 'https://fbse.bj/jeux', en: 'https://fbse.bj/en/jeux' },
    },
  });
  expect(metadonnees.robots).toBeUndefined();
  expect(demandes).toEqual([]);
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(PageJeux(proprietes('de'))).rejects.toMatchObject(introuvable);
  await expect(generateMetadata(proprietes('de'))).rejects.toMatchObject(introuvable);
});
