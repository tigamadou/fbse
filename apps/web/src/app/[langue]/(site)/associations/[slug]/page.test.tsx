import { createServer, type RequestListener, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { FicheAssociation } from '@/api/associations';
import { PAGES } from '@/config/navigation';
import PageAssociation, { generateMetadata } from './page';

vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  useRouter: () => ({ push: vi.fn() }),
}));

let serveur: Server;
let demandes: string[];
let reponse: RequestListener;

const fiche = (autres: Partial<FicheAssociation> = {}): FicheAssociation => ({
  slug: 'club',
  nom: 'Club fictif',
  sigle: 'CF',
  logo: null,
  ville: 'Cotonou',
  departement: { cle: 'littoral', nom: 'Littoral' },
  presentation: 'Présentation fictive.',
  langue: 'fr',
  telephone: '+229 01 00 00 00 77',
  courriel: 'contact@club.example',
  site: 'https://site.club.example',
  teams: [{ slug: 'lucioles', nom: 'Les Lucioles', tag: 'LUC', logo: null, ville: 'Cotonou', membres: 3, jeux: [] }],
  ...autres,
});

const servir = (autres: Partial<FicheAssociation> = {}) => {
  reponse = (_, sortie) =>
    sortie.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(fiche(autres)));
};
const repondre = (statut: number) => {
  reponse = (_, sortie) => sortie.writeHead(statut).end();
};

const TEAMS = PAGES.teams.disponible;

beforeEach(async () => {
  demandes = [];
  servir();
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
  PAGES.teams.disponible = TEAMS;
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  serveur.closeAllConnections();
  serveur.close();
});

const proprietes = (langue = 'fr', slug = 'club') => ({ params: Promise.resolve({ langue, slug }) });
const rendre = async (langue = 'fr') =>
  renderToStaticMarkup(await PageAssociation(proprietes(langue))).replaceAll('&amp;', '&');
const liens = (html: string) => [...html.matchAll(/ href="([^"]*)"/g)].map(([, href]) => href!);

test.each(['fr', 'en'])('un seul appel, à la fiche seule, sans lien court (%s)', async (langue) => {
  const html = await rendre(langue);

  expect(demandes).toEqual([`/api/v1/associations/club?langue=${langue}`]);
  expect(html).not.toMatch(/\/liens\/|\/qr\/|c-share/);
});

test.each([
  ['fr', 'Accueil', '/', '/associations'],
  ['en', 'Home', '/en', '/en/associations'],
])('le fil et un seul h1 (%s)', async (langue, accueil, racine, annuaire) => {
  const html = await rendre(langue);

  expect(html).toContain('<main class="p-association">');
  expect(html.match(/<h1[^>]*>Club fictif<\/h1>/g)).toHaveLength(1);
  expect(html.match(/<h1/g)).toHaveLength(1);
  expect(html).toContain(`<a class="c-breadcrumb__lien" href="${racine}">${accueil}</a>`);
  expect(html).toContain(`<a class="c-breadcrumb__lien" href="${annuaire}">Associations</a>`);
  expect(html).toContain('aria-current="page">Club fictif</span>');
});

test.each([
  ['fr', 'Teams du club', '/teams/lucioles'],
  ['en', 'Club teams', '/en/teams/lucioles'],
])('avec des teams : un h2 et les cartes liées à leurs pages (%s)', async (langue, titre, href) => {
  const html = await rendre(langue);

  expect(html.match(/<h2[^>]*>.*?<\/h2>/g)).toEqual([`<h2 class="p-association__titre">${titre}</h2>`]);
  expect(liens(html)).toContain(href);
});

test('sans team : ni section, ni h2', async () => {
  servir({ teams: [] });

  const html = await rendre();

  expect(html).not.toMatch(/<section|<h2|c-club-teams|p-association__blocs/);
});

test('teams fermées au registre : les cartes, sans lien', async () => {
  PAGES.teams.disponible = false;

  const html = await rendre();

  expect(html).toContain('Les Lucioles');
  expect(liens(html).filter((href) => href.includes('/teams/'))).toEqual([]);
});

test('404 : introuvable, dans la page et dans les métadonnées', async () => {
  repondre(404);
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(rendre()).rejects.toMatchObject(introuvable);
  await expect(generateMetadata(proprietes())).rejects.toMatchObject(introuvable);
});

test.each([
  ['fr', 'Association', 'Page de l’association indisponible', '/associations/club'],
  ['en', 'Association', 'Association page unavailable', '/en/associations/club'],
])('panne (%s) : titre de panne, noindex, « Réessayer »', async (langue, titre, message, href) => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  repondre(500);

  const html = await rendre(langue);

  expect(html).toContain('<meta name="robots" content="noindex"/>');
  expect(html.match(/<h1[^>]*>(.*?)<\/h1>/)?.[1]).toBe(titre);
  expect(html).toContain(message);
  expect(liens(html)).toContain(href);
  expect(await generateMetadata(proprietes(langue))).toEqual({ title: titre });
});

test.each([
  ['fr', '', 'La page de l’association Club fictif\u00a0: contact et teams.'],
  ['en', '/en', 'Club fictif association page: contact and teams.'],
])('métadonnées (%s) : titre, description et aperçu, sans aucune coordonnée', async (langue, prefixe, description) => {
  const balises = await generateMetadata(proprietes(langue));

  expect(balises.title).toBe('Club fictif — Associations');
  expect(balises.description).toBe(description);
  expect(balises.robots).toBeUndefined();
  expect(balises.alternates?.canonical).toBe(`https://fbse.bj${prefixe}/associations/club`);
  expect(balises.openGraph).toMatchObject({
    images: [{ url: 'https://fbse.bj/partage/defaut.jpg', alt: 'Club fictif' }],
  });
  expect(JSON.stringify(balises)).not.toMatch(/\+229|contact@|site\.club\.example/);
});

test('langue inconnue : 404', async () => {
  await expect(rendre('de')).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404');
});

const MENTION = '<p class="c-lang-notice">Available in French only</p>';
const mentions = (html: string) => html.match(/c-lang-notice/g)?.length ?? 0;

test('en anglais, une présentation en français : la mention, une fois, sous l’en-tête', async () => {
  const html = await rendre('en');

  expect(mentions(html)).toBe(1);
  expect(html).toContain(`</header><div class="l-container p-association__mention">${MENTION}</div>`);
});

test.each([
  ['en anglais sans présentation', 'en', { presentation: '' }],
  ['en anglais avec un contenu servi en anglais', 'en', { presentation: 'Fictional.', langue: 'en' as const }],
  ['en français', 'fr', {}],
])('aucune mention %s', async (_, langue, autres) => {
  servir(autres);

  expect(mentions(await rendre(langue))).toBe(0);
});

test('en panne, aucune mention', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  repondre(500);

  expect(mentions(await rendre('en'))).toBe(0);
});
