import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { FicheLieu } from '@/api/lieux';
import { PAGES } from '@/config/navigation';
import PageLieu, { generateMetadata } from './page';

const IMAGE = {
  adresse: 'https://images.test/salle.webp',
  largeur: 1600,
  hauteur: 900,
  partage: 'https://images.test/salle.jpg',
  declinaisons: [],
};
const PHOTO = { image: IMAGE, description: 'Salle fictive', langue: 'fr' as const };
const RESPONSABLE = { nom: 'Personne fictive', telephone: '+229 01 00 00 00 09', courriel: 'lieu@example.example' };

const ficheLieu = (autres: Partial<FicheLieu> = {}): FicheLieu => ({
  slug: 'cyber-akpakpa',
  nom: 'Cyber Akpakpa',
  ville: 'Cotonou',
  departement: { cle: 'littoral', nom: 'Littoral' },
  capacite: 80,
  postes: 24,
  adresse: 'Rue fictive 1',
  latitude: null,
  longitude: null,
  homologue: true,
  detail_postes: '16 PS5, 8 PC',
  equipements: ['pc'],
  precision_equipements: '',
  connexion: 'Fibre',
  accessibilite: '',
  horaires: '',
  langue: 'fr',
  photos: [PHOTO],
  responsable: RESPONSABLE,
  accueille_tournois: true,
  tournois: {
    nombre: 2,
    a_venir: [
      {
        slug: 'open',
        nom: 'Open fictif',
        langue: 'fr',
        debut: '2027-01-10',
        fin: '2027-01-10',
        lieu: '',
        statut: 'a-venir',
      },
    ],
    passes: [{ slug: 'coupe', nom: 'Coupe fictive', langue: 'fr', debut: '2026-01-10', fin: '2026-01-11' }],
  },
  lien: { prefixe: 'l', code: 'akp' },
  ...autres,
});

const LIEN = {
  prefixe: 'l',
  code: 'akp',
  adresse_courte: 'https://fbse.bj/l/akp',
  page: '/lieux/cyber-akpakpa',
  titre: 'Cyber Akpakpa',
  surtitre: 'Lieu',
  langue: 'fr',
};

let serveur: Server;
let demandes: string[];
let fiche: { statut: number; corps: FicheLieu };
let lien: number;

const DISPONIBLES = {
  lieux: PAGES.lieux.disponible,
  tournois: PAGES.tournois.disponible,
  contact: PAGES.contact.disponible,
};

beforeEach(async () => {
  demandes = [];
  fiche = { statut: 200, corps: ficheLieu() };
  lien = 200;
  PAGES.lieux.disponible = false;
  PAGES.tournois.disponible = false;
  PAGES.contact.disponible = true;
  serveur = createServer((requete, sortie) => {
    demandes.push(requete.url!);
    const estLien = requete.url!.startsWith('/api/v1/liens/');
    sortie
      .writeHead(estLien ? lien : fiche.statut, { 'Content-Type': 'application/json' })
      .end(JSON.stringify(estLien ? LIEN : fiche.corps));
  });
  await new Promise<void>((pret) => serveur.listen(0, '127.0.0.1', pret));
  vi.stubEnv('API_URL', `http://127.0.0.1:${(serveur.address() as AddressInfo).port}`);
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  PAGES.lieux.disponible = DISPONIBLES.lieux;
  PAGES.tournois.disponible = DISPONIBLES.tournois;
  PAGES.contact.disponible = DISPONIBLES.contact;
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  serveur.closeAllConnections();
  serveur.close();
});

const proprietes = (langue = 'fr', slug = 'cyber-akpakpa') => ({ params: Promise.resolve({ langue, slug }) });
const rendre = async (langue = 'fr') =>
  renderToStaticMarkup(await PageLieu(proprietes(langue))).replaceAll('&amp;', '&');
// Le panneau Partager, fermé, porte son propre titre : il n'est pas un bloc de la page
const titres = (html: string) =>
  [...html.replace(/<dialog[\s\S]*?<\/dialog>/g, '').matchAll(/<h2[^>]*>(.*?)<\/h2>/g)].map(([, titre]) => titre);
const liens = (html: string) => [...html.matchAll(/ href="([^"]*)"/g)].map(([, href]) => href!);
const servir = (autres: Partial<FicheLieu>) => {
  fiche = { statut: 200, corps: ficheLieu(autres) };
};
const compte = (html: string, texte: string) => html.split(texte).length - 1;

/** Les tournois de la fiche, chacun servi dans la langue donnée. */
const tournoisEn = (aVenir: 'fr' | 'en', passes: 'fr' | 'en'): FicheLieu['tournois'] => {
  const { tournois } = ficheLieu();
  return {
    ...tournois,
    a_venir: tournois.a_venir.map((t) => ({ ...t, langue: aVenir })),
    passes: tournois.passes.map((t) => ({ ...t, langue: passes })),
  };
};
const SANS_TEXTE = { detail_postes: '', connexion: '', photos: [] };

test('demande la fiche puis son lien court, dans la langue de la page', async () => {
  await rendre('en');

  expect(demandes).toEqual(['/api/v1/lieux/cyber-akpakpa?langue=en', '/api/v1/liens/l/akp?langue=en']);
});

test.each([
  ['fr', 'Accueil', '/', 'Lieux', '/lieux'],
  ['en', 'Home', '/en', 'Venues', '/en/lieux'],
])('le fil et un seul titre de page en %s', async (langue, accueil, racine, annuaire, adresse) => {
  const html = await rendre(langue);

  expect(html).toContain('<main class="p-lieu">');
  expect(html).toContain(`<a class="c-breadcrumb__lien" href="${racine}">${accueil}</a>`);
  expect(html).toContain(`<a class="c-breadcrumb__lien" href="${adresse}">${annuaire}</a>`);
  expect(html).toContain('<span class="c-breadcrumb__texte" aria-current="page">Cyber Akpakpa</span>');
  expect(html.match(/<h1[^>]*>/g)).toHaveLength(1);
});

test('les photos, l’en-tête, puis les blocs, dans l’ordre du mobile', async () => {
  const html = await rendre();
  const places = [
    'c-breadcrumb',
    'c-venue-gallery',
    'c-venue-header',
    'p-lieu__principal',
    'c-venue-specs',
    'p-lieu__cote',
    'c-venue-contact',
    'p-lieu__organiser',
    'c-share-card',
  ].map((classe) => html.indexOf(classe));

  expect(places).toEqual([...places].sort((a, b) => a - b));
  expect(places[0]).toBeGreaterThanOrEqual(0);
  expect(titres(html)).toEqual([
    'Caractéristiques',
    'Tournois en cours et à venir',
    'Tournois passés',
    'Responsable',
    'Organiser ici',
    'Partager ce lieu',
  ]);
  // La galerie porte son propre conteneur : hors de tout autre, elle va d'un bord à l'autre sous md
  expect(html).toMatch(/<\/nav><\/div><div class="c-venue-gallery /);
});

const SANS_CARACTERISTIQUE: Partial<FicheLieu> = {
  capacite: null,
  postes: null,
  detail_postes: '',
  equipements: [],
  connexion: '',
};
const TOURNOIS = ficheLieu().tournois;
const BLOCS: [nom: string, autres: Partial<FicheLieu>, titre: string | null, classe: string][] = [
  ['photos', { photos: [] }, null, 'c-venue-gallery'],
  [
    'caractéristiques',
    { ...SANS_CARACTERISTIQUE, tournois: { ...TOURNOIS, nombre: 0 } },
    'Caractéristiques',
    'p-lieu__specs',
  ],
  [
    'tournois à venir',
    { tournois: { ...TOURNOIS, a_venir: [] } },
    'Tournois en cours et à venir',
    'c-tournament-list--a-venir',
  ],
  ['tournois passés', { tournois: { ...TOURNOIS, passes: [] } }, 'Tournois passés', 'c-tournament-list--passes'],
  ['responsable', { responsable: null }, 'Responsable', 'p-lieu__responsable'],
  ['organiser', { accueille_tournois: false }, 'Organiser ici', 'p-lieu__organiser'],
];
const TOUS = [
  'Caractéristiques',
  'Tournois en cours et à venir',
  'Tournois passés',
  'Responsable',
  'Organiser ici',
  'Partager ce lieu',
];

test.each(BLOCS)('le bloc « %s » vide seul disparaît avec son titre', async (_nom, autres, titre, classe) => {
  servir(autres);

  const html = await rendre();

  expect(titres(html)).toEqual(TOUS.filter((t) => t !== titre));
  expect(html).not.toContain(classe);
});

test('tout vide, lien court compris : l’en-tête seul, sans grille ni conteneur vide', async () => {
  servir(Object.assign({}, ...BLOCS.map(([, autres]) => autres), { tournois: { nombre: 0, a_venir: [], passes: [] } }));
  lien = 500;

  const html = await rendre();

  expect(titres(html)).toEqual([]);
  expect(html.match(/<h1[^>]*>/g)).toHaveLength(1);
  expect(html).not.toMatch(/p-lieu__(blocs|principal|cote)/);
  expect(html).not.toMatch(/<(section|div|ul)[^>]*><\/\1>/);
});

test.each([
  ['principale', { responsable: null, accueille_tournois: false }, 500, 'p-lieu__principal', 'p-lieu__cote'],
  [
    'de côté',
    { ...SANS_CARACTERISTIQUE, tournois: { nombre: 0, a_venir: [], passes: [] } },
    200,
    'p-lieu__cote',
    'p-lieu__principal',
  ],
])('la colonne %s seule : l’autre n’est pas écrite', async (_nom, autres, statut, presente, absente) => {
  servir(autres);
  lien = statut;

  const html = await rendre();

  expect(html).toContain(presente);
  expect(html).not.toContain(absente);
  expect(html).toContain('p-lieu__blocs--une');
});

test('les deux colonnes : la grille en garde deux', async () => {
  expect(await rendre()).not.toContain('p-lieu__blocs--une');
});

test('un responsable aux trois champs vides n’a pas de bloc ; un téléphone seul en a un', async () => {
  servir({ responsable: { nom: '', telephone: '', courriel: '' } });
  expect(titres(await rendre())).not.toContain('Responsable');

  servir({ responsable: { nom: '', telephone: '+229 01 00 00 00 09', courriel: '' } });
  expect(titres(await rendre())).toContain('Responsable');
});

test.each([404, 500])('lien court en échec (%i) : la page complète, sans QR ni « Partager »', async (statut) => {
  lien = statut;

  const html = await rendre();

  expect(titres(html)).toEqual(TOUS.slice(0, -1));
  expect(html).not.toContain('c-share-card');
  expect(html).not.toContain('Partager');
});

test('avec le lien court : le bouton « Partager » dans l’en-tête et le QR dans la colonne', async () => {
  const html = await rendre();

  expect(html).toMatch(/c-venue-header__actions">[\s\S]*Partager[\s\S]*<\/header>/);
  expect(html).toContain('c-share-card');
});

test.each([
  ['detail_postes', { detail_postes: 'Huit postes' }],
  ['precision_equipements', { precision_equipements: 'Casques' }],
  ['connexion', { connexion: 'Fibre' }],
  ['accessibilite', { accessibilite: 'Plain-pied' }],
  ['horaires', { horaires: 'Le soir' }],
  ['une description de photo', {}],
])('page anglaise, texte français (%s) : une seule mention', async (nom, autres) => {
  servir({
    detail_postes: '',
    connexion: '',
    photos: nom === 'une description de photo' ? [PHOTO] : [],
    tournois: tournoisEn('en', 'en'),
    ...autres,
  });

  const html = await rendre('en');

  expect(compte(html, 'class="c-lang-notice"')).toBe(1);
  expect(html.indexOf('c-lang-notice')).toBeGreaterThan(html.indexOf('</header>'));
});

test.each<['fr' | 'en', 'fr' | 'en', Partial<FicheLieu>]>([
  ['fr', 'fr', {}],
  ['en', 'en', {}],
  ['en', 'fr', { detail_postes: '', connexion: '', photos: [{ ...PHOTO, description: '' }] }],
])('page %s, textes en %s, tournois dans la langue de la page : aucune mention', async (langue, servie, autres) => {
  servir({ langue: servie, tournois: tournoisEn(langue, langue), ...autres });

  expect(await rendre(langue)).not.toContain('c-lang-notice');
});

test.each<[string, Partial<FicheLieu>]>([
  ['à venir, textes traduits', { tournois: tournoisEn('fr', 'en') }],
  ['passé, textes traduits', { tournois: tournoisEn('en', 'fr') }],
  ['à venir, sans texte saisi', { ...SANS_TEXTE, tournois: tournoisEn('fr', 'en') }],
  ['passé, sans texte saisi', { ...SANS_TEXTE, tournois: tournoisEn('en', 'fr') }],
])('page anglaise, tournoi servi en français (%s) : une seule mention', async (_, autres) => {
  servir({ langue: 'en', ...autres });

  const html = await rendre('en');

  expect(compte(html, 'class="c-lang-notice"')).toBe(1);
  expect(html).toMatch(/<\/header><div class="l-container p-lieu__mention"><p class="c-lang-notice">/);
});

test.each(['fr', 'en'])('aucun tournoi n’est lié tant que leurs pages sont fermées (%s)', async (langue) => {
  const html = await rendre(langue);

  expect(html).toContain('Open fictif');
  expect(liens(html).filter((href) => href.includes('/tournois'))).toEqual([]);
});

test('registre des tournois ouvert : les lignes les lient', async () => {
  PAGES.tournois.disponible = true;

  const html = await rendre();

  expect(liens(html)).toEqual(expect.arrayContaining(['/tournois/open', '/tournois/coupe']));
});

test.each([
  ['fr', '/contact?objet=tournoi'],
  ['en', '/en/contact?objet=tournoi'],
])('« Déclarer un tournoi » en %s, et aucun lien vers les autres annuaires', async (langue, adresse) => {
  const html = await rendre(langue);

  expect(liens(html)).toContain(adresse);
  expect(liens(html).filter((href) => /\/(communautes|associations)/.test(href))).toEqual([]);
});

test('sans page de contact, la phrase reste et le bouton disparaît', async () => {
  PAGES.contact.disponible = false;

  const html = await rendre();

  expect(titres(html)).toContain('Organiser ici');
  expect(liens(html).filter((href) => href.includes('contact?'))).toEqual([]);
});

test('lieu absent : 404, sans demander le lien', async () => {
  fiche.statut = 404;

  await expect(rendre()).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404');
  await expect(generateMetadata(proprietes())).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404');
  expect(demandes.filter((chemin) => chemin.includes('liens'))).toEqual([]);
});

test('une langue inconnue donne 404', async () => {
  await expect(rendre('de')).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404');
});

test.each([
  ['fr', '/lieux/cyber-akpakpa', 'Lieux', 'Fiche indisponible'],
  ['en', '/en/lieux/cyber-akpakpa', 'Venues', 'Page unavailable'],
])('panne en %s : un titre, « Réessayer », rien à indexer', async (langue, adresse, titre, panne) => {
  fiche.statut = 500;

  const html = await rendre(langue);

  expect(html).toContain('<meta name="robots" content="noindex"/>');
  expect(html.match(/<h1[^>]*>(.*?)<\/h1>/)?.[1]).toBe(titre);
  expect(html.match(/<h1[^>]*>/g)).toHaveLength(1);
  expect(html).toContain('c-error-state');
  expect(html).toContain(panne);
  expect(html).toContain(`href="${adresse}"`);
  expect(await generateMetadata(proprietes(langue))).toEqual({ title: panne });
});

test.each([
  ['fr', 'Cyber Akpakpa — Lieux', 'Cyber Akpakpa, lieu de jeu à Cotonou (Littoral).', '/lieux/cyber-akpakpa'],
  ['en', 'Cyber Akpakpa — Venues', 'Cyber Akpakpa, a place to play in Cotonou (Littoral).', '/en/lieux/cyber-akpakpa'],
])('métadonnées en %s : titre, description, canonique et première photo', async (langue, titre, texte, adresse) => {
  const meta = await generateMetadata(proprietes(langue));

  expect(meta.title).toBe(titre);
  expect(meta.description).toBe(texte);
  expect(meta.alternates?.canonical).toBe(`https://fbse.bj${adresse}`);
  expect(meta.robots).toBeUndefined();
  expect(meta.openGraph?.images).toEqual([
    { url: IMAGE.partage, width: 1200, height: 630, type: 'image/jpeg', alt: 'Salle fictive' },
  ]);
});

test.each([
  [[], 'https://fbse.bj/partage/defaut.jpg'],
  [[{ ...PHOTO, description: '' }], IMAGE.partage],
])('aperçu avec les photos %j : le nom en remplacement', async (photos, url) => {
  servir({ photos });

  const meta = await generateMetadata(proprietes());

  expect(meta.openGraph?.images).toEqual([expect.objectContaining({ url, alt: 'Cyber Akpakpa' })]);
});

test.each(['fr', 'en'])('aucun contact ni adresse postale dans les métadonnées (%s)', async (langue) => {
  const ecrites = JSON.stringify(await generateMetadata(proprietes(langue)));

  for (const prive of [...Object.values(RESPONSABLE), 'Rue fictive 1']) expect(ecrites).not.toContain(prive);
});

const voirTout = (html: string) =>
  [...html.matchAll(/<a class="p-lieu__tout" href="([^"]*)">(.*?)<\/a>/g)].map(([, href, contenu]) => [
    href,
    contenu!.replace(/<span aria-hidden="true">.*?<\/span>/g, '').replace(/<[^>]+>/g, ''),
  ]);

test.each([
  ['fr', '', ['Voir tout, Tournois en cours et à venir', 'Voir tout, Tournois passés']],
  ['en', '/en', ['See all, Current and upcoming tournaments', 'See all, Past tournaments']],
])('en %s, un « Voir tout » par bloc, filtré sur le lieu', async (langue, prefixe, noms) => {
  PAGES.tournois.disponible = true;

  expect(voirTout(await rendre(langue))).toEqual([
    [`${prefixe}/tournois?lieu=cyber-akpakpa`, noms[0]],
    [`${prefixe}/tournois?lieu=cyber-akpakpa&statut=termine`, noms[1]],
  ]);
});

test('bloc vide : ni titre ni « Voir tout »', async () => {
  PAGES.tournois.disponible = true;
  const { tournois } = ficheLieu();
  servir({ tournois: { ...tournois, a_venir: [] } });

  const html = await rendre();

  expect(titres(html)).not.toContain('Tournois en cours et à venir');
  expect(voirTout(html).map(([href]) => href)).toEqual(['/tournois?lieu=cyber-akpakpa&statut=termine']);
});

test('registre des tournois fermé : aucun « Voir tout »', async () => {
  const html = await rendre();

  expect(titres(html)).toContain('Tournois passés');
  expect(voirTout(html)).toEqual([]);
});
