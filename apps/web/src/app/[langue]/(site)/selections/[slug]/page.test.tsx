import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { Echeance, Selection } from '@/api/selections';
import { PAGES } from '@/config/navigation';
import PageSelection, { generateMetadata } from './page';

const IMAGE = {
  adresse: '/media/e.webp',
  largeur: 1600,
  hauteur: 900,
  partage: '/media/e.jpg',
  declinaisons: [{ largeur: 480, adresse: '/media/e-480.webp' }],
};
const ECHEANCE: Echeance = {
  nom: 'Championnats d’Afrique',
  lieu: 'Cotonou',
  langue: 'fr',
  debut: '2027-02',
  precision: 'mois',
  type: 'competition',
  selections: [],
};
const SELECTION: Selection = {
  slug: 'tekken-8-open',
  jeu: { nom: 'Tekken 8', code: 'TK8' },
  categorie: 'open',
  saison: '2026–2027',
  joueurs: 2,
  image: IMAGE,
  prochaine: ECHEANCE,
  effectif: [
    {
      pseudo: 'Zangbéto',
      nom: null,
      statut: 'titulaire',
      capitaine: true,
      selections: 4,
      rang: 1,
      image: null,
      joueur: 'zangbeto',
    },
    {
      pseudo: 'Sèna',
      nom: null,
      statut: 'remplacant',
      capitaine: false,
      selections: 1,
      rang: 5,
      image: null,
      joueur: 'sena',
    },
  ],
  staff: [{ nom: 'Prénom Nom', role: 'Sélectionneur', langue: 'fr' }],
  echeances: [{ ...ECHEANCE, nom: 'Stage de préparation', type: 'preparation' }, ECHEANCE],
  palmares: [
    {
      rang: 2,
      competition: 'Coupe continentale',
      langue: 'fr',
      mois: '2026-02',
      jeu: 'Tekken 8',
      categorie: 'open',
      joueur: 'Zangbéto',
    },
  ],
  methode: { accroche: 'Le classement national.', etapes: [{ titre: 'Classement', texte: 'Retenus.' }], langue: 'fr' },
  lien: { prefixe: 's', code: 'tk8' },
};
const LIEN = {
  prefixe: 's',
  code: 'tk8',
  adresse_courte: 'https://fbse.bj/s/tk8',
  page: '/selections/tekken-8-open',
  titre: 'Tekken 8 — Open',
  surtitre: '',
  langue: 'fr',
};

let serveur: Server;
let demandes: URL[];
let selection: { statut: number; corps: Selection };
let lien: { statut: number };

beforeEach(async () => {
  demandes = [];
  selection = { statut: 200, corps: SELECTION };
  lien = { statut: 200 };
  serveur = createServer((requete, sortie) => {
    const url = new URL(requete.url!, 'http://api');
    demandes.push(url);
    const estLien = url.pathname.startsWith('/api/v1/liens/');
    sortie
      .writeHead(estLien ? lien.statut : selection.statut, { 'Content-Type': 'application/json' })
      .end(JSON.stringify(estLien ? { ...LIEN, langue: url.searchParams.get('langue') } : selection.corps));
  });
  await new Promise<void>((pret) => serveur.listen(0, '127.0.0.1', pret));
  vi.stubEnv('API_URL', `http://127.0.0.1:${(serveur.address() as AddressInfo).port}`);
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

const OUVERTES = { federation: PAGES.federation.disponible, selections: PAGES.selections.disponible };

afterEach(() => {
  PAGES.federation.disponible = OUVERTES.federation;
  PAGES.selections.disponible = OUVERTES.selections;
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  serveur.closeAllConnections();
  serveur.close();
});

const proprietes = (langue = 'fr', slug = 'tekken-8-open') => ({ params: Promise.resolve({ langue, slug }) });
const rendre = async (langue = 'fr') =>
  renderToStaticMarkup(await PageSelection(proprietes(langue))).replaceAll('&amp;', '&');
const servir = (corps: Partial<Selection>) => (selection = { statut: 200, corps: { ...SELECTION, ...corps } });
const texte = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

test('lit la sélection et son lien court dans la langue de la page', async () => {
  await rendre('en');

  expect(demandes.map((url) => [url.pathname, url.searchParams.get('langue')])).toEqual([
    ['/api/v1/selections/tekken-8-open', 'en'],
    ['/api/v1/liens/s/tk8', 'en'],
  ]);
});

test('titre, saison, composition, échéance, partage, effectif, staff, calendrier, palmarès et méthode', async () => {
  const html = await rendre();

  expect(html).toMatch(/^(<link [^>]*>)*<main class="p-selection">/);
  expect(html).toContain('<h1 class="p-selection__titre">Tekken 8 — Open</h1>');
  expect(html).toContain('Sélection nationale <span class="p-selection__pays">du Bénin</span>');
  expect(html).toContain('<span class="p-selection__info">Saison 2026–2027</span>');
  expect(html).toContain('<span class="p-selection__info">1 joueur · 1 remplaçant</span>');
  expect(html).toContain(
    '<span class="p-selection__info"><span class="p-selection__prefixe">Prochaine échéance : </span>' +
      '<span>Championnats d’Afrique</span>, févr. 2027</span>',
  );
  expect(html).toContain('c-share-panel__declencheur');
  const reperes = [
    'p-selection__photo',
    'c-breadcrumb',
    '<h1',
    '>Effectif</h2>',
    '>Staff</h2>',
    '>Calendrier international</h2>',
    '>Palmarès</h2>',
    '>Méthode de sélection</h2>',
  ].map((repere) => html.indexOf(repere));
  expect(reperes).not.toContain(-1);
  expect(reperes).toEqual([...reperes].sort((a, b) => a - b));
  expect(html.match(/c-echeances__ligne/g)).toHaveLength(2);
  expect(html.match(/c-palmares__ligne/g)).toHaveLength(1);
  expect(html).not.toContain('lang="');
  expect(html).not.toContain('c-lang-notice');
  expect(html).not.toContain('name="robots"');
});

test('avec photo : image de tête prioritaire, image de partage absolue', async () => {
  const html = await rendre();
  const photo = /<div class="p-selection__photo"><img [^>]*>/.exec(html)![0];

  expect(photo).toContain('alt="Photo de la sélection Tekken 8 — Open"');
  expect(photo).toContain('loading="eager"');
  expect(photo).toContain('sizes="(min-width: 1440px) 1440px, 100vw"');
  expect((await generateMetadata(proprietes())).openGraph).toMatchObject({
    images: [{ url: 'https://fbse.bj/media/e.jpg', alt: 'Photo de la sélection Tekken 8 — Open' }],
  });
});

test('sans photo : aucun cadre, image d’aperçu au sigle', async () => {
  servir({ image: null });
  const html = await rendre();

  expect(html).not.toContain('p-selection__photo');
  expect(html).not.toContain('<img');
  expect((await generateMetadata(proprietes())).openGraph).toMatchObject({
    images: [{ url: 'https://fbse.bj/partage/defaut.jpg', alt: 'Tekken 8 — Open' }],
  });
});

test('sections vides : ni titre, ni bloc', async () => {
  servir({ staff: [], echeances: [], palmares: [], methode: null, prochaine: null, effectif: [] });
  const html = await rendre();

  expect(html).not.toMatch(/p-selection__intertitre|c-method-block/);
  expect(html).not.toContain('p-selection__colonnes');
  expect(html).not.toContain('p-selection__methode');
  expect(html).not.toContain('p-selection__prefixe');
  expect(html.match(/class="p-selection__info"/g)).toHaveLength(1);
});

test('une seule colonne remplie garde son bloc', async () => {
  servir({ staff: [], echeances: [] });
  const html = await rendre();

  expect(html).toContain('p-selection__colonnes');
  expect(html).not.toContain('>Calendrier international</h2>');
  expect(html).toContain('>Palmarès</h2>');
});

test('contenu français sous /en : une seule mention, lang="fr" sur chaque texte', async () => {
  const html = await rendre('en');

  expect(html.match(/Available in French only/g)).toHaveLength(1);
  expect(html.indexOf('Available in French only')).toBeGreaterThan(html.indexOf('</h1>'));
  expect(html).toContain('<span lang="fr">Championnats d’Afrique</span>, Feb 2027');
  expect(html).toContain('<span class="p-selection__fonction" lang="fr">');
  expect(html).toContain('<p class="c-method-block__accroche" lang="fr">');
});

test.each([
  ['la prochaine échéance', { prochaine: ECHEANCE }],
  ['un membre du staff', { staff: SELECTION.staff }],
  ['une échéance', { echeances: SELECTION.echeances }],
  ['un résultat', { palmares: SELECTION.palmares }],
  ['la méthode', { methode: SELECTION.methode }],
])('une mention pour %s seule en français', async (_nom, corps) => {
  servir({ prochaine: null, staff: [], echeances: [], palmares: [], methode: null, ...corps });

  expect((await rendre('en')).match(/Available in French only/g)).toHaveLength(1);
});

test('contenu traduit : ni mention ni lang', async () => {
  const en = { langue: 'en' as const };
  servir({
    prochaine: { ...ECHEANCE, ...en },
    staff: [{ ...SELECTION.staff[0]!, ...en }],
    echeances: [{ ...ECHEANCE, ...en }],
    palmares: [{ ...SELECTION.palmares[0]!, ...en }],
    methode: { ...SELECTION.methode!, ...en },
  });
  const html = await rendre('en');

  expect(html).not.toContain('c-lang-notice');
  expect(html).not.toContain('lang="');
});

test('sélection Jeunes aux valeurs nulles : aucun mot d’information retenue', async () => {
  const sans = { nom: null, capitaine: false, selections: null, rang: null, image: null, joueur: null };
  servir({
    categorie: 'jeunes',
    image: null,
    effectif: [
      { pseudo: 'Dossou_FC', statut: 'titulaire', ...sans },
      { pseudo: 'Kiki229', statut: 'remplacant', ...sans },
    ],
  });
  const html = await rendre();
  const effectif = /<section class="p-selection__effectif">.*?<\/section>/.exec(html)![0];

  expect(texte(effectif).trim()).toBe('Effectif Dossou_FC Titulaire Kiki229 Remplaçant');
  expect(effectif).not.toMatch(/<img|—|mineur|capitaine|national|data-|nom-joueur/);
  expect(html).not.toContain('<img');
});

test('fil d’Ariane : sans lien tant que les pages sont fermées, avec liens ensuite', async () => {
  const fil = async () => /<nav class="c-breadcrumb".*?<\/nav>/.exec(await rendre())![0];
  PAGES.federation.disponible = PAGES.selections.disponible = false;

  expect(await fil()).not.toContain('<a ');
  expect(texte(await fil())).toBe(' La Fédération / Équipes nationales / Tekken 8 · Open ');

  PAGES.federation.disponible = PAGES.selections.disponible = true;

  expect(await fil()).toContain('href="/federation">La Fédération</a>');
  expect(await fil()).toContain('href="/selections">Équipes nationales</a>');
});

test('métadonnées : canonique, description sans pseudo, aperçu sans date', async () => {
  const meta = await generateMetadata(proprietes('en'));

  expect(meta).toMatchObject({
    title: 'Tekken 8 — Open — National team',
    description: 'Benin national team: Tekken 8 — Open, 2026–2027 season.',
    alternates: { canonical: 'https://fbse.bj/en/selections/tekken-8-open' },
    openGraph: { type: 'website', locale: 'en_GB' },
    twitter: { card: 'summary_large_image' },
  });
  expect(meta.openGraph).not.toHaveProperty('publishedTime');
  expect(JSON.stringify(meta)).not.toMatch(/Zangbéto|Sèna/);
});

test('le nom est dans l’effectif, pas dans le palmarès ni les métadonnées', async () => {
  servir({ effectif: SELECTION.effectif.map((membre) => ({ ...membre, nom: `Inventé ${membre.pseudo}` })) });
  const html = await rendre();
  const effectif = /<section class="p-selection__effectif">.*?<\/section>/.exec(html)![0];
  const palmares = /<li class="c-palmares__ligne.*?<\/li>/.exec(html)![0];

  expect(effectif).toContain('Inventé Zangbéto');
  expect(palmares).toContain('Zangbéto');
  expect(html.match(/Inventé/g)).toHaveLength(2);
  expect(JSON.stringify(await generateMetadata(proprietes()))).not.toContain('Inventé');
});

test.each([404, 500])('lien court illisible (%s) : la page s’affiche sans partage', async (statut) => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  lien = { statut };
  const html = await rendre();

  expect(html).toContain('<h1');
  expect(html).not.toContain('p-selection__partager');
  expect(html).not.toContain('<dialog');
});

test.each([404, 410])('sélection absente après le contrôle du proxy (%s) : notFound', async (statut) => {
  selection = { statut, corps: SELECTION };
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(PageSelection(proprietes())).rejects.toMatchObject(introuvable);
  await expect(generateMetadata(proprietes())).rejects.toMatchObject(introuvable);
});

test('en panne : titre, message, « Réessayer » vers la même adresse, et pas d’indexation', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  selection = { statut: 500, corps: SELECTION };
  const html = await rendre('en');

  expect(html).toMatch(/<h1[^>]*>National team<\/h1>/);
  expect(html).toContain('The team could not be loaded.');
  expect(html).toContain('<meta name="robots" content="noindex"/>');
  expect(html).toMatch(/<a [^>]*href="\/en\/selections\/tekken-8-open"[^>]*>Try again<\/a>/);
  expect(await generateMetadata(proprietes('en'))).toEqual({ title: 'National team' });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(PageSelection(proprietes('de'))).rejects.toMatchObject(introuvable);
  await expect(generateMetadata(proprietes('de'))).rejects.toMatchObject(introuvable);
  expect(demandes).toEqual([]);
});

/** Ouvre ou ferme la page des joueurs, quel que soit le registre ; rendu après le test par « restoreAllMocks ». */
const ouvrirJoueurs = (ouverte: boolean) => vi.spyOn(PAGES.joueurs, 'disponible', 'get').mockReturnValue(ouverte);
const profils = (html: string) =>
  [...html.matchAll(/<a class="p-selection__profil" href="([^"]*)"/g)].map(([, adresse]) => adresse);

test('page des joueurs fermée : l’effectif n’a aucun lien', async () => {
  ouvrirJoueurs(false);

  expect(await rendre()).not.toContain('p-selection__profil');
});

test.each([
  ['fr', ''],
  ['en', '/en'],
])('page des joueurs ouverte (%s) : chaque pseudo mène au profil', async (langue, prefixe) => {
  ouvrirJoueurs(true);

  expect(profils(await rendre(langue))).toEqual([`${prefixe}/joueurs/zangbeto`, `${prefixe}/joueurs/sena`]);
});

test('page des joueurs ouverte, slugs retenus par l’API : aucun lien', async () => {
  ouvrirJoueurs(true);
  servir({ effectif: SELECTION.effectif.map((membre) => ({ ...membre, joueur: null })) });

  expect(profils(await rendre())).toEqual([]);
});
