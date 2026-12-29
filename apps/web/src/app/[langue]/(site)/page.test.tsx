import { createServer, type RequestListener, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import type { Accueil as Donnees, ArticleResume } from '@/api/contenus';
import { type ClePage, PAGES } from '@/config/navigation';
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

// Des tests ouvrent des pages en modifiant le registre en mémoire : il est rendu tel quel après chacun
const REGISTRE = Object.values(PAGES).map((page) => [page, page.disponible] as const);

afterEach(() => {
  for (const [page, disponible] of REGISTRE) page.disponible = disponible;
  vi.unstubAllEnvs();
  serveur.closeAllConnections();
  serveur.close();
});

const rendrePage = async (langue: string) => renderToStaticMarkup(await Accueil({ params: params(langue) }));
const rendre = async (langue: string) =>
  renderToStaticMarkup(await Layout({ params: params(langue), children: await Accueil({ params: params(langue) }) }));

const titres = (html: string, niveau: 1 | 2 | 3) =>
  [...html.matchAll(new RegExp(`<h${niveau}[^>]*>(.*?)</h${niveau}>`, 'gs'))].map(([, texte]) =>
    texte!.replace(/<[^>]*>/g, ''),
  );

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

const IMAGE = {
  adresse: '/media/a.webp',
  largeur: 1200,
  hauteur: 750,
  partage: '/media/a.jpg',
  declinaisons: [
    { largeur: 480, adresse: '/media/a-480.webp' },
    { largeur: 768, adresse: '/media/a-768.webp' },
  ],
};

const tournoi = (slug: string, autres: Partial<Donnees['tournois'][number]> = {}): Donnees['tournois'][number] => ({
  slug,
  nom: `Tournoi ${slug}`,
  code: 'TK8',
  statut: 'a-venir',
  langue: 'fr',
  image: null,
  ...autres,
});

const communaute = (slug: string): Donnees['communautes'][number] => ({
  slug,
  nom: `Communauté ${slug}`,
  sigle: 'TKC',
  jeux: ['Tekken 8'],
  ville: 'Cotonou',
  membres: 12,
  plateformes: [],
  image: null,
});

const complet = (): Donnees => ({
  carrousel: [article('v1'), article('v2')],
  actualites: [article('a1', { image: IMAGE }), article('a2')],
  chiffres: [
    { cle: 'joueurs', valeur: 4812 },
    { cle: 'teams', valeur: 386 },
  ],
  tournois: [tournoi('t1', { statut: 'en-cours', image: IMAGE }), tournoi('t2', { code: '' })],
  jeux: [
    { slug: 'tekken', nom: 'Tekken 8', code: 'TK8', image: null },
    { slug: 'mlbb', nom: 'MLBB', code: 'MLBB', image: null },
  ],
  communautes: [communaute('c1'), communaute('c2')],
  associations: [
    { slug: 's1', nom: 'Cotonou Esports Club', sigle: 'CEC', image: null },
    { slug: 's2', nom: 'Ouidah E-Sport', sigle: 'OES', image: IMAGE },
  ],
  partenaires: [
    { nom: 'Comité (démo)', lien: 'https://example.org/comite', image: null },
    { nom: 'Équipementier (démo)', lien: '', image: null },
  ],
});

const SECTIONS = [
  'c-hero-carousel',
  'p-accueil__actualites ',
  'p-accueil__chiffres ',
  'p-accueil__tournois ',
  'c-games-coverflow ',
  'p-accueil__rejoindre ',
  'p-accueil__communautes ',
  'p-accueil__associations ',
  'p-accueil__partenaires ',
];

const TITRES_FR = [
  'Actualités',
  'Les chiffres clés',
  'Compétitions à venir',
  'Les jeux officiels',
  'Pourquoi nous rejoindre',
  'Trouver une communauté',
  'Associations affiliées',
  'Nos partenaires',
];

/** Titres des sections, sans ceux des articles du carrousel. */
const titresDeSection = (html: string) => titres(html, 2).filter((titre) => !titre.startsWith('Titre '));

const section = (html: string, nom: string) => {
  const debut = html.indexOf(`<section class="p-accueil__${nom} `);
  return debut < 0 ? '' : html.slice(debut, html.indexOf('</section>', debut));
};

const liens = (html: string) => [...html.matchAll(/<a [^>]*?href="([^"]*)"/g)].map(([, href]) => href!);

test('toutes les sections, dans l’ordre de la maquette, avec chaque titre une seule fois', async () => {
  servir(complet());

  const html = await rendrePage('fr');

  const positions = SECTIONS.map((classe) =>
    html.indexOf(`class="${classe.startsWith('c-g') ? 'l-section ' : ''}${classe}`),
  );
  expect(positions).not.toContain(-1);
  expect(positions).toEqual([...positions].sort((a, b) => a - b));
  expect(titresDeSection(html)).toEqual(TITRES_FR);
});

test('les titres des sections sont traduits sous /en', async () => {
  servir(complet());

  expect(titresDeSection(await rendrePage('en'))).toEqual([
    'News',
    'Key figures',
    'Upcoming competitions',
    'The official games',
    'Why join us',
    'Find a community',
    'Affiliated associations',
    'Our partners',
  ]);
});

test.each([
  ['fr', 'href="/jeux/tekken"'],
  ['en', 'href="/en/jeux/tekken"'],
])('les panneaux des jeux mènent à leur page (%s)', async (langue, adresse) => {
  servir(complet());

  expect(await rendrePage(langue)).toContain(adresse);
});

test.each([
  ['actualites', 'Actualités'],
  ['tournois', 'Compétitions à venir'],
  ['jeux', 'Les jeux officiels'],
  ['communautes', 'Trouver une communauté'],
  ['associations', 'Associations affiliées'],
  ['partenaires', 'Nos partenaires'],
] as const)('la section « %s » vide est masquée, titre et liens compris', async (cle, titre) => {
  for (const page of Object.values(PAGES)) page.disponible = true;
  servir({ ...complet(), [cle]: [] });

  const html = await rendrePage('fr');

  expect(titresDeSection(html)).toEqual(TITRES_FR.filter((t) => t !== titre));
  expect(html).not.toContain(`p-accueil__${cle}`);
  if (cle === 'jeux') expect(html).not.toContain('c-games-coverflow');
});

test.each([
  ['absents', []],
  [
    'tous à zéro',
    [
      { cle: 'joueurs', valeur: 0 },
      { cle: 'teams', valeur: 0 },
    ],
  ],
])('chiffres %s : section masquée', async (_, chiffres) => {
  servir({ ...complet(), chiffres });

  const html = await rendrePage('fr');

  expect(titresDeSection(html)).toEqual(TITRES_FR.filter((t) => t !== 'Les chiffres clés'));
  expect(html).not.toContain('p-accueil__chiffres');
});

test('les chiffres suivent l’ordre fixe ; un chiffre nul ou inconnu est omis', async () => {
  servir({
    chiffres: [
      { cle: 'lieux', valeur: 57 },
      { cle: 'matchs', valeur: 0 },
      { cle: 'inconnu', valeur: 9 },
      { cle: 'tournois', valeur: 142 },
      { cle: 'teams', valeur: 386 },
      { cle: 'joueurs', valeur: 4812 },
    ],
  });

  const html = section(await rendrePage('fr'), 'chiffres');

  expect([...html.matchAll(/c-stat-tile__libelle">([^<]*)</g)].map(([, l]) => l)).toEqual([
    'joueurs référencés',
    'teams',
    'tournois organisés',
    'lieux référencés',
  ]);
});

test('cartes des actualités : variante d’accueil et largeurs d’image', async () => {
  servir(complet());

  const html = section(await rendrePage('fr'), 'actualites');

  expect(html).toContain('c-news-card--accueil');
  expect(html).toContain(
    'sizes="(min-width: 1440px) 440px, (min-width: 1024px) 31vw, (min-width: 768px) 46vw, calc(100vw - 40px)"',
  );
  expect(titres(html, 3)).toEqual(['Titre a1', 'Titre a2']);
});

test('les photos des actualités sont demandées à l’approche, et lisibles sans JavaScript', async () => {
  servir({ actualites: [article('a1', { image: IMAGE })] });

  const html = section(await rendrePage('fr'), 'actualites');

  expect(html).toMatch(/<noscript><img [^>]*><\/noscript><span class="c-photo__attente"><\/span>/);
  expect(html.match(/<img /g)).toHaveLength(1);
});

test('aucun article du carrousel n’est ajouté à la section Actualités', async () => {
  servir(complet());

  const html = section(await rendrePage('fr'), 'actualites');

  expect(html).toContain('Titre a1');
  expect(html).not.toContain('Titre v1');
  expect(html).not.toContain('Titre v2');
});

test('cartes des tournois : photo déclinée, statut, et carte sans jeu ni image', async () => {
  servir(complet());

  const html = section(await rendrePage('fr'), 'tournois');

  expect(html).toContain('src="/media/a-480.webp"');
  expect(html).toContain('srcSet="/media/a-480.webp 480w, /media/a-768.webp 768w"');
  expect(html).toContain('sizes="(min-width: 1440px) 440px, (min-width: 1024px) 31vw, (min-width: 768px) 46vw, 296px"');
  expect(html).toContain('En cours');
  expect(html).toContain('À venir');
  expect(html.match(/<img /g)).toHaveLength(1);
  // Demandée à l'approche, et lisible sans JavaScript
  expect(html).toMatch(/<noscript><img [^>]*><\/noscript><span class="c-photo__attente"><\/span>/);
});

test('une image de tournoi sans déclinaison garde son adresse', async () => {
  servir({ tournois: [tournoi('t1', { image: { ...IMAGE, declinaisons: [] } })] });

  const html = section(await rendrePage('fr'), 'tournois');

  expect(html).toContain('src="/media/a.webp"');
  expect(html).not.toContain('srcSet');
});

test('un tournoi non traduit est marqué lang="fr" sous /en, pas en français', async () => {
  PAGES.tournois.disponible = true;
  servir(complet());

  expect(section(await rendrePage('en'), 'tournois')).toContain(
    'lang="fr"><a class="c-card__lien" href="/en/tournois/t1">Tournoi t1',
  );
  expect(section(await rendrePage('fr'), 'tournois')).not.toContain('lang="fr"');
});

test.each(['tournois', 'communautes'])('la rangée « %s » est un arrêt clavier nommé par son titre', async (nom) => {
  servir(complet());

  const html = section(await rendrePage('fr'), nom);

  expect(html).toContain(`role="region" aria-labelledby="accueil-${nom}" tabindex="0"`);
  expect(html).toContain(`id="accueil-${nom}"`);
});

test('les rangées de logos sont nommées ; un partenaire sans lien n’est pas un lien', async () => {
  PAGES.contact.disponible = true;
  PAGES.associations.disponible = false;
  servir(complet());

  const html = await rendrePage('fr');

  const associations = section(html, 'associations');
  expect(associations).toContain('aria-label="Associations affiliées"');
  expect(associations).toContain('CEC');
  expect(associations).toContain('alt="Ouidah E-Sport"');
  expect(liens(associations)).toEqual(['/contact?objet=affiliation']);
  expect(associations).not.toContain('p-accueil__tout');
  const partenaires = section(html, 'partenaires');
  expect(partenaires).toContain('aria-label="Nos partenaires"');
  expect(liens(partenaires)).toEqual(['https://example.org/comite', '/contact?objet=partenariat']);
});

test.each([
  ['fr', '', 'Toutes les associations'],
  ['en', '/en', 'All associations'],
])('associations ouvertes (%s) : chaque logo mène à sa fiche, puis le lien vers toutes', async (langue, pre, texte) => {
  PAGES.contact.disponible = true;
  PAGES.associations.disponible = true;
  servir(complet());

  const associations = section(await rendrePage(langue), 'associations');

  expect(liens(associations)).toEqual(
    ['/associations/s1', '/associations/s2', '/associations', '/contact?objet=affiliation'].map((a) => `${pre}${a}`),
  );
  // Maquette : un bouton secondaire juste avant celui de l'affiliation, et un seul lien pour les deux mises en page
  expect(associations).toContain(
    `<div class="p-accueil__action"><a href="${pre}/associations" class="c-button c-button--secondaire c-button--48 p-accueil__annuaire">${texte}</a><a href="${pre}/contact?objet=affiliation"`,
  );
});

test.each([
  [true, false, ['/associations']],
  [false, true, ['/contact?objet=affiliation']],
  [false, false, []],
])(
  'emplacement d’action des associations (annuaire %s, contact %s) : les seuls liens ouverts, sans emplacement vide',
  async (annuaire, contact, attendus) => {
    PAGES.associations.disponible = annuaire;
    PAGES.contact.disponible = contact;
    servir(complet());

    const associations = section(await rendrePage('fr'), 'associations');
    const action = associations.split('<div class="p-accueil__action">')[1];

    expect(action === undefined ? [] : liens(action)).toEqual(attendus);
    expect(action === undefined).toBe(attendus.length === 0);
  },
);

test.each([
  ['fr', '/joueurs'],
  ['en', '/en/joueurs'],
])('« Explorer la base » mène à l’annuaire des joueurs (%s)', async (langue, adresse) => {
  servir({ ...complet(), carrousel: [] });

  const html = await rendrePage(langue);

  const texte = langue === 'fr' ? 'Explorer la base' : 'Explore the database';
  expect(html).toMatch(new RegExp(`<a [^>]*href="${adresse}"[^>]*>(?:<[^>]*>)*${texte}`));
});

describe('liens selon le registre', () => {
  const ouvrir = (...cles: ClePage[]) => {
    for (const page of Object.values(PAGES)) page.disponible = cles.includes(page.cle);
  };

  const liensDeLaPage = async (langue: string, donnees: Donnees) => {
    servir(donnees);
    return liens(await rendrePage(langue)).filter((href) => href.startsWith('/'));
  };
  const sansArticles = (): Donnees => ({ ...complet(), carrousel: [] });

  test.each([complet, sansArticles])('registre fermé : aucun lien interne', async (donnees) => {
    ouvrir();

    expect(await liensDeLaPage('fr', donnees())).toEqual([]);
  });

  test.each<[ClePage, () => Donnees, string[]]>([
    // Carrousel : « Lire l’article » et « Toutes les actualités » de chaque image ; puis cartes et lien de la section
    [
      'actualites',
      complet,
      [
        '/actualites/v1',
        '/actualites',
        '/actualites/v2',
        '/actualites',
        '/actualites/a1',
        '/actualites/a2',
        '/actualites',
      ],
    ],
    ['tournois', complet, ['/tournois', '/tournois/t1', '/tournois/t2']],
    ['tournois', sansArticles, ['/tournois', '/tournois', '/tournois/t1', '/tournois/t2']],
    ['jeux', complet, ['/jeux/tekken', '/jeux/mlbb']],
    ['communautes', complet, ['/communautes/c1', '/communautes/c2', '/communautes']],
    ['joueurs', sansArticles, ['/joueurs']],
    ['inscription', complet, ['/inscription']],
    ['federation', complet, ['/federation']],
    ['contact', complet, ['/contact?objet=affiliation', '/contact?objet=partenariat']],
    ['associations', complet, ['/associations/s1', '/associations/s2', '/associations']],
  ])('la page « %s » déclarée disponible reçoit ses liens', async (cle, donnees, attendus) => {
    ouvrir(cle);

    expect(await liensDeLaPage('fr', donnees())).toEqual(attendus);
    expect(await liensDeLaPage('en', donnees())).toEqual(attendus.map((adresse) => `/en${adresse}`));
  });
});
