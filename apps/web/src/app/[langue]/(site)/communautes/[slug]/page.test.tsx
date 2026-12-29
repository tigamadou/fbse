import { createServer, type RequestListener, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { FicheCommunaute, LigneCommunaute } from '@/api/communautes';
import type { LienCourt } from '@/api/liens';
import { PAGES } from '@/config/navigation';
import PageCommunaute, { generateMetadata } from './page';

let serveur: Server;
let demandes: string[];
let reponseFiche: RequestListener;
let reponseLien: RequestListener;

const lien = (service: string, nom: string) => ({ service, nom, precision: '', controle: '2026-11-03' });
const tournoi = { slug: 'open', nom: 'Open', langue: 'fr' as const, debut: '2026-10-10', fin: '2026-10-10' };
const similaire: LigneCommunaute = {
  slug: 'beta',
  nom: 'Beta',
  sigle: 'BET',
  jeux: [],
  ville: null,
  departement: null,
  type: 'joueurs',
  membres: 0,
  plateformes: [],
  lien: { prefixe: 'k', code: 'bet' },
};

const fiche = (autres: Partial<FicheCommunaute> = {}): FicheCommunaute => ({
  slug: 'tekken-cotonou',
  nom: 'Tekken Cotonou',
  sigle: 'TKC',
  jeux: [{ slug: 'tekken-8', nom: 'Tekken 8', code: 'TK8' }],
  ville: 'Cotonou',
  departement: { cle: 'littoral', nom: 'Littoral' },
  type: 'joueurs',
  membres: 312,
  lien: { prefixe: 'k', code: 'tkc' },
  image: null,
  presentation: 'Les joueurs de Tekken.',
  langue: 'fr',
  creation: 2023,
  lieu: { slug: 'cyber', nom: 'Cyber Akpakpa' },
  liens: [lien('wa', 'WhatsApp'), lien('dc', 'Discord')],
  tournois: { nombre: 0, a_venir: [], passes: [] },
  similaires: [],
  ...autres,
});

const LIEN: LienCourt = {
  prefixe: 'k',
  code: 'tkc',
  adresse_courte: 'https://fbse.bj/k/tkc',
  page: '/communautes/tekken-cotonou',
  titre: 'Tekken Cotonou',
  surtitre: 'Communauté',
  langue: 'fr',
};

const json =
  (code: number, corps: unknown): RequestListener =>
  (_, sortie) =>
    sortie.writeHead(code, { 'Content-Type': 'application/json' }).end(JSON.stringify(corps));
const servir = (autres: Partial<FicheCommunaute> = {}) => {
  reponseFiche = json(200, fiche(autres));
};

const OUVERTES = {
  contact: PAGES.contact.disponible,
  lieux: PAGES.lieux.disponible,
  tournois: PAGES.tournois.disponible,
};

beforeEach(async () => {
  demandes = [];
  servir();
  reponseLien = json(200, LIEN);
  PAGES.contact.disponible = true;
  PAGES.lieux.disponible = false;
  PAGES.tournois.disponible = false;
  serveur = createServer((requete, sortie) => {
    demandes.push(requete.url!);
    (requete.url!.startsWith('/api/v1/liens/') ? reponseLien : reponseFiche)(requete, sortie);
  });
  await new Promise<void>((pret) => serveur.listen(0, '127.0.0.1', pret));
  vi.stubEnv('API_URL', `http://127.0.0.1:${(serveur.address() as AddressInfo).port}`);
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
  PAGES.contact.disponible = OUVERTES.contact;
  PAGES.lieux.disponible = OUVERTES.lieux;
  PAGES.tournois.disponible = OUVERTES.tournois;
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  serveur.closeAllConnections();
  serveur.close();
});

const proprietes = (langue = 'fr') => ({ params: Promise.resolve({ langue, slug: 'tekken-cotonou' }) });
const rendre = async (langue = 'fr') =>
  renderToStaticMarkup(await PageCommunaute(proprietes(langue))).replaceAll('&amp;', '&');

const sansDialogues = (html: string) => html.replace(/<dialog[\s\S]*?<\/dialog>/g, '');
const titres = (html: string) =>
  [...sansDialogues(html).matchAll(/<h2[^>]*>(.*?)<\/h2>/g)].map(([, contenu]) => contenu!.replace(/<[^>]*>/g, ''));
const liens = (html: string) => [...html.matchAll(/ href="([^"]*)"/g)].map(([, href]) => href!);

test('demande la fiche dans la langue, puis son lien court', async () => {
  const html = await rendre('en');

  expect(demandes).toEqual(['/api/v1/communautes/tekken-cotonou?langue=en', '/api/v1/liens/k/tkc?langue=en']);
  expect(html.match(/<h1/g)).toHaveLength(1);
});

test.each([
  ['fr', '/', '/communautes', 'Accueil', 'Communautés', 'Rejoindre la communauté'],
  ['en', '/en', '/en/communautes', 'Home', 'Communities', 'Join the community'],
])('fil et titre « Rejoindre » en %s', async (langue, accueil, annuaire, nomAccueil, nomAnnuaire, titre) => {
  const html = await rendre(langue);

  expect(html).toContain(`href="${accueil}">${nomAccueil}</a>`);
  expect(html).toContain(`href="${annuaire}">${nomAnnuaire}</a>`);
  expect(html).toContain('aria-current="page">Tekken Cotonou</span>');
  expect(titres(html)).toEqual([titre]);
});

const combinaisons = [0, 1, 2, 3, 4, 5, 6, 7].map((n) => [Boolean(n & 4), Boolean(n & 2), Boolean(n & 1)]);

test.each(combinaisons)('à venir %s, passés %s, similaires %s : ni trou ni titre orphelin', async (a, p, s) => {
  servir({
    tournois: {
      nombre: 0,
      a_venir: a ? [{ ...tournoi, lieu: '', statut: 'a-venir' }] : [],
      passes: p ? [{ ...tournoi, slug: 'ancien' }] : [],
    },
    similaires: s ? [similaire] : [],
  });

  const html = await rendre();

  expect(titres(html)).toEqual(
    [
      'Rejoindre la communauté',
      a && 'Tournois en cours et à venir',
      p && 'Tournois passés',
      s && 'Communautés similaires',
    ].filter(Boolean),
  );
  for (const [presente, classe] of [
    [a, 'p-communaute__tournois'],
    [p, 'p-communaute__passes'],
    [s, 'p-communaute__similaires'],
    [a || p || s, 'p-communaute__blocs'],
  ] as const) {
    expect(html.includes(classe), classe).toBe(presente);
  }
  // Registre des tournois fermé ; une similaire a sa page
  expect(liens(html).filter((href) => href.includes('/tournois'))).toEqual([]);
  expect(liens(html).includes('/communautes/beta')).toBe(s);
  if (s) expect(html).toContain('<h3 class="c-community-directory__titre">');
});

test('le panneau reçoit les services publiés, dans l’ordre', async () => {
  const html = await rendre();

  expect([...html.matchAll(/<input type="radio"[^>]*>([^<]+)<\/label>/g)].map(([, nom]) => nom)).toEqual([
    'Fiche',
    'WhatsApp',
    'Discord',
  ]);
  expect(liens(html)).toContain('/qr/k/tkc');
});

test('sans lien publié : « Partager » reste, sans « Rejoindre · » ni « Signaler un lien »', async () => {
  servir({ liens: [] });

  const html = await rendre();

  expect(liens(html)).toContain('/qr/k/tkc');
  expect(titres(html)).toEqual(['Rejoindre la communauté']);
  expect(html).not.toContain('Rejoindre · ');
  expect(html).not.toContain('Signaler un lien');
  expect(liens(html).filter((href) => href.startsWith('/k/'))).toEqual([]);
});

test('lien court en panne : page complète, sans « Partager »', async () => {
  reponseLien = json(500, {});

  const html = await rendre();

  expect(html).toContain('href="/k/tkc/wa"');
  expect(html).not.toContain('c-share-panel');
  expect(titres(html)).toEqual(['Rejoindre la communauté']);
});

test('ni lien publié ni partage : aucun titre « Rejoindre » ni encadré', async () => {
  servir({ liens: [] });
  reponseLien = json(500, {});

  const html = await rendre();

  expect(titres(html)).toEqual([]);
  expect(html).not.toContain('c-community-header__rejoindre');
});

test.each([
  ['fr', '/contact', 'Signaler un lien'],
  ['en', '/en/contact', 'Report a link'],
])('« %s » : le signalement nomme la page, sans préfixe de langue', async (langue, chemin, libelle) => {
  const href = `${chemin}?objet=signalement&page=%2Fcommunautes%2Ftekken-cotonou`;

  expect(await rendre(langue)).toMatch(
    new RegExp(`<a href="${href.replaceAll('?', '\\?')}" class="c-button[^"]*">${libelle}</a>`),
  );

  PAGES.contact.disponible = false;

  expect(await rendre(langue)).not.toContain(libelle);
});

test.each([
  ['fr', '/lieux/cyber'],
  ['en', '/en/lieux/cyber'],
])('le lieu habituel (%s) : sans lien tant que « lieux » est fermé, lié une fois ouvert', async (langue, adresse) => {
  const ferme = await rendre(langue);
  expect(ferme).toContain('Cyber Akpakpa');
  expect(liens(ferme).filter((href) => href.includes('/lieux'))).toEqual([]);

  PAGES.lieux.disponible = true;

  expect(liens(await rendre(langue)).filter((href) => href.includes('/lieux'))).toEqual([adresse]);
});

test('sans lieu habituel publié : aucune mention ni lien, même « lieux » ouvert', async () => {
  PAGES.lieux.disponible = true;
  servir({ lieu: null });

  const html = await rendre();

  expect(html).not.toContain('Cyber Akpakpa');
  expect(liens(html).filter((href) => href.includes('/lieux'))).toEqual([]);
});

test('aucun lien vers le domaine d’un groupe', async () => {
  // Les canaux de partage seuls sortent du site
  const html = sansDialogues(await rendre());

  expect(liens(html).filter((href) => href.startsWith('http'))).toEqual([]);
});

test('communauté retirée : 404', async () => {
  reponseFiche = json(404, { detail: 'absente' });

  await expect(PageCommunaute(proprietes())).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404');
});

test('langue inconnue : 404', async () => {
  await expect(PageCommunaute(proprietes('xx'))).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404');
});

test.each([
  ['fr', 'Communautés', 'Page indisponible', '/communautes/tekken-cotonou'],
  ['en', 'Communities', 'Page unavailable', '/en/communautes/tekken-cotonou'],
])('panne en %s : non indexée, un seul h1, « Réessayer »', async (langue, h1, titre, adresse) => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  reponseFiche = json(500, {});

  const html = await rendre(langue);

  expect(html).toContain('<meta name="robots" content="noindex"/>');
  expect([...html.matchAll(/<h1[^>]*>(.*?)<\/h1>/g)].map(([, t]) => t)).toEqual([h1]);
  expect(titres(html)).toEqual([titre]);
  expect(liens(html)).toContain(adresse);
  expect(await generateMetadata(proprietes(langue))).toEqual({ title: titre });
});

const image = { adresse: '/logo.png', largeur: 400, hauteur: 400, partage: '/partage-logo.jpg', declinaisons: [] };

test.each([
  ['fr', 'Les joueurs de Tekken.', 'Tekken Cotonou — Communautés', 'Les joueurs de Tekken.', 'fr_FR'],
  ['en', 'Tekken players.', 'Tekken Cotonou — Communities', 'Tekken players.', 'en_GB'],
  ['en', '', 'Tekken Cotonou — Communities', 'The Tekken Cotonou community at the Benin Esports Federation.', 'en_GB'],
])('métadonnées en %s avec « %s »', async (langue, presentation, titre, description, locale) => {
  servir({ presentation, langue: langue as 'fr' | 'en', image });

  const metadonnees = await generateMetadata(proprietes(langue));
  const chemin = `${langue === 'en' ? '/en' : ''}/communautes/tekken-cotonou`;

  expect(metadonnees.title).toBe(titre);
  expect(metadonnees.description).toBe(description);
  expect(metadonnees.alternates?.canonical).toBe(`https://fbse.bj${chemin}`);
  expect(metadonnees.robots).toBeUndefined();
  expect(metadonnees.openGraph).toMatchObject({
    locale,
    images: [{ url: 'https://fbse.bj/partage/defaut.jpg', alt: 'Tekken Cotonou' }],
  });
  expect(JSON.stringify(metadonnees)).not.toContain('logo');
});

test('en anglais, une présentation restée en français garde sa langue dans l’aperçu', async () => {
  const metadonnees = await generateMetadata(proprietes('en'));

  expect(metadonnees.openGraph).toMatchObject({ locale: 'fr_FR' });
});

const MENTION = '<p class="c-lang-notice">Available in French only</p>';
const mentions = (html: string) => html.match(/c-lang-notice/g)?.length ?? 0;
const precise = { ...lien('wa', 'WhatsApp'), precision: 'Validation par un admin' };

test.each([
  ['une présentation', { liens: [] }],
  ['une présentation et une précision', { liens: [precise] }],
  ['la précision d’un lien seule', { presentation: '', liens: [lien('dc', 'Discord'), precise] }],
])('en anglais, %s en français : la mention, une fois, sous l’en-tête', async (_, autres) => {
  servir(autres);

  const html = await rendre('en');

  expect(mentions(html)).toBe(1);
  expect(html).toContain(`</header><div class="l-container p-communaute__mention">${MENTION}</div>`);
});

test.each([
  ['en anglais sans texte saisi', 'en', { presentation: '' }],
  ['en anglais avec un contenu servi en anglais', 'en', { presentation: 'Tekken players.', langue: 'en' as const }],
  ['en français', 'fr', { liens: [precise] }],
])('aucune mention %s', async (_, langue, autres) => {
  servir(autres);

  expect(mentions(await rendre(langue))).toBe(0);
});

test('en panne, aucune mention', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  reponseFiche = json(500, {});

  expect(mentions(await rendre('en'))).toBe(0);
});

const annonce = { ...tournoi, lieu: '', statut: 'a-venir' as const };
const tournois = (aVenir: 'fr' | 'en', passes: 'fr' | 'en') => ({
  nombre: 2,
  a_venir: [{ ...annonce, langue: aVenir }],
  passes: [{ ...tournoi, slug: 'coupe', langue: passes }],
});

test.each<[string, Partial<FicheCommunaute>]>([
  ['à venir, textes traduits', { langue: 'en', tournois: tournois('fr', 'en') }],
  ['passé, textes traduits', { langue: 'en', tournois: tournois('en', 'fr') }],
  ['à venir, sans texte saisi', { langue: 'en', presentation: '', tournois: tournois('fr', 'en') }],
  ['passé, sans texte saisi', { langue: 'en', presentation: '', tournois: tournois('en', 'fr') }],
  ['à venir et textes en français', { tournois: tournois('fr', 'fr') }],
])('en anglais, tournoi servi en français (%s) : une seule mention', async (_, autres) => {
  servir(autres);

  const html = await rendre('en');

  expect(mentions(html)).toBe(1);
  expect(html).toContain(`</header><div class="l-container p-communaute__mention">${MENTION}</div>`);
});

test.each([
  ['en anglais, tout servi en anglais', 'en', 'en' as const],
  ['en français', 'fr', 'fr' as const],
])('avec des tournois, aucune mention %s', async (_, langue, servie) => {
  servir({ langue: servie, tournois: tournois(servie, servie) });

  expect(mentions(await rendre(langue))).toBe(0);
});

const voirTout = (html: string) =>
  [...html.matchAll(/<a class="p-communaute__tout" href="([^"]*)">(.*?)<\/a>/g)].map(([, href, contenu]) => [
    href,
    contenu!.replace(/<span aria-hidden="true">.*?<\/span>/g, '').replace(/<[^>]+>/g, ''),
  ]);
const TOURNOIS = {
  nombre: 2,
  a_venir: [{ ...tournoi, lieu: '', statut: 'a-venir' as const }],
  passes: [{ ...tournoi, slug: 'ancien', lieu: '' }],
};

test.each([
  ['fr', '', ['Voir tout, Tournois en cours et à venir', 'Voir tout, Tournois passés']],
  ['en', '/en', ['See all, Current and upcoming tournaments', 'See all, Past tournaments']],
])('en %s, un « Voir tout » par bloc, filtré sur la communauté', async (langue, prefixe, noms) => {
  PAGES.tournois.disponible = true;
  servir({ tournois: TOURNOIS });

  const html = await rendre(langue);

  expect(voirTout(html)).toEqual([
    [`${prefixe}/tournois?communaute=tekken-cotonou`, noms[0]],
    [`${prefixe}/tournois?communaute=tekken-cotonou&statut=termine`, noms[1]],
  ]);
  expect(liens(html)).toEqual(expect.arrayContaining([`${prefixe}/tournois/open`, `${prefixe}/tournois/ancien`]));
});

test('bloc vide : ni titre ni « Voir tout »', async () => {
  PAGES.tournois.disponible = true;
  servir({ tournois: { ...TOURNOIS, passes: [] } });

  const html = await rendre();

  expect(titres(html)).not.toContain('Tournois passés');
  expect(voirTout(html).map(([href]) => href)).toEqual(['/tournois?communaute=tekken-cotonou']);
});

test('registre des tournois fermé : aucun « Voir tout »', async () => {
  servir({ tournois: TOURNOIS });

  const html = await rendre();

  expect(titres(html)).toContain('Tournois passés');
  expect(voirTout(html)).toEqual([]);
});
