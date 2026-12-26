import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import type { FicheJeu } from '@/api/fiche-jeu';
import { PAGES } from '@/config/navigation';
import PageJeu, { generateMetadata } from './page';

const IMAGE = { adresse: '/media/v.webp', largeur: 1200, hauteur: 630, partage: '/media/v.jpg', declinaisons: [] };

const FICHE: FicheJeu = {
  slug: 'tekken-8',
  nom: 'Tekken 8',
  code: 'TK8',
  actif: true,
  editeur: 'Bandai Namco',
  genre: 'Combat',
  presentation: 'Jeu de combat en trois dimensions.',
  langue: 'fr',
  format: '1v1',
  plateformes: ['PS5', 'PC'],
  pegi: 12,
  logo: null,
  banniere: null,
  image: null,
  reglement: null,
  lien: { prefixe: 'g', code: 'tk8' },
  chiffres: { tournois: 5, joueurs: 0, teams: 0, communautes: 2 },
  a_venir: [
    {
      slug: 'etape-3',
      nom: 'Étape 3',
      langue: 'fr',
      debut: '2026-10-10',
      fin: '2026-10-10',
      lieu: 'Palais des Sports, Cotonou',
      statut: 'a-venir',
    },
  ],
  passes: [{ slug: 'etape-2', nom: 'Étape 2', langue: 'fr', debut: '2026-10-04', fin: '2026-10-04' }],
  communautes: [{ slug: 'tekken-parakou', nom: 'Tekken Parakou', membres: 86 }],
  teams: [],
};
const LIEN = {
  prefixe: 'g',
  code: 'tk8',
  adresse_courte: 'https://fbse.bj/g/tk8',
  page: '/jeux/tekken-8',
  titre: 'Tekken 8',
  surtitre: '',
  langue: 'fr',
};

let serveur: Server;
let demandes: URL[];
let fiche: { statut: number; corps: FicheJeu };
let lien: { statut: number };
/** La langue servie est la langue demandée : une traduction complète. */
let traduite: boolean;

beforeEach(async () => {
  demandes = [];
  fiche = { statut: 200, corps: FICHE };
  lien = { statut: 200 };
  traduite = false;
  serveur = createServer((requete, sortie) => {
    const url = new URL(requete.url!, 'http://api');
    demandes.push(url);
    const estLien = url.pathname.startsWith('/api/v1/liens/');
    const langue = url.searchParams.get('langue') as FicheJeu['langue'];
    const servie = <T extends object>(objet: T) => (traduite ? { ...objet, langue } : objet);
    const corps = estLien
      ? { ...LIEN, langue }
      : servie({ ...fiche.corps, a_venir: fiche.corps.a_venir.map(servie), passes: fiche.corps.passes.map(servie) });
    sortie
      .writeHead(estLien ? lien.statut : fiche.statut, { 'Content-Type': 'application/json' })
      .end(JSON.stringify(corps));
  });
  await new Promise<void>((pret) => serveur.listen(0, '127.0.0.1', pret));
  vi.stubEnv('API_URL', `http://127.0.0.1:${(serveur.address() as AddressInfo).port}`);
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
  vi.spyOn(console, 'error').mockImplementation(() => {});
  ouvrir(false);
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  serveur.closeAllConnections();
  serveur.close();
});

/** Ouvre ou ferme les pages des tournois et des communautés, quel que soit le registre. */
function ouvrir(tournois: boolean, communautes = tournois) {
  vi.spyOn(PAGES.tournois, 'disponible', 'get').mockReturnValue(tournois);
  vi.spyOn(PAGES.communautes, 'disponible', 'get').mockReturnValue(communautes);
}

const servir = (champs: Partial<FicheJeu>) => {
  fiche.corps = { ...FICHE, ...champs };
};
const proprietes = (langue = 'fr') => ({ params: Promise.resolve({ langue, slug: 'tekken-8' }) });
const rendre = async (langue = 'fr') => renderToStaticMarkup(await PageJeu(proprietes(langue)));
const titres = (html: string) => [...html.matchAll(/<h2[^>]*>(.*?)<\/h2>/g)].map(([, titre]) => titre);
const compte = (html: string, motif: RegExp) => (html.match(motif) ?? []).length;
/** Les titres des blocs de la page : ceux des panneaux de l'en-tête n'en sont pas. */
const titresDesBlocs = (html: string) => titres(html.slice(html.indexOf('</header>')));

test.each(['fr', 'en'])('lit la fiche puis le lien court, dans la langue de la page (%s)', async (langue) => {
  await rendre(langue);

  expect(demandes.map(({ pathname, search }) => `${pathname}${search}`)).toEqual([
    `/api/v1/jeux/tekken-8?langue=${langue}`,
    `/api/v1/liens/g/tk8?langue=${langue}`,
  ]);
});

test('l’en-tête porte le seul h1 et le partage', async () => {
  const html = await rendre();

  expect(compte(html, /<h1/g)).toBe(1);
  expect(html).toContain('<h1 class="c-game-header__titre">Tekken 8</h1>');
  expect(html).toContain('c-share-panel');
  expect(html).not.toContain('c-breadcrumb');
});

test('sans code de lien : aucune demande de lien, pas de partage', async () => {
  servir({ lien: { prefixe: 'g', code: '' } });

  expect(await rendre()).not.toContain('c-share-panel');
  expect(demandes).toHaveLength(1);
});

test.each([404, 500])('lien court illisible (%i) : la page complète, sans partage', async (statut) => {
  lien = { statut };

  const html = await rendre();

  expect(html).not.toContain('c-share-panel');
  expect(titresDesBlocs(html)).toHaveLength(5);
});

const BLOCS = [
  {
    titre: 'Chiffres',
    classe: 'p-jeu__chiffres',
    vide: { chiffres: { tournois: 0, joueurs: 0, teams: 0, communautes: 0 } },
  },
  { titre: 'À propos', classe: 'p-jeu__a-propos', vide: { presentation: '' } },
  { titre: 'Tournois à venir', classe: 'p-jeu__a-venir', vide: { a_venir: [] } },
  { titre: 'Communautés', classe: 'p-jeu__communautes', vide: { communautes: [] } },
  { titre: 'Tournois passés', classe: 'p-jeu__passes', vide: { passes: [] } },
];
const COMBINAISONS = Array.from({ length: 2 ** BLOCS.length }, (_, masque) => ({
  presents: BLOCS.filter((_bloc, rang) => masque & (1 << rang)).map(({ titre }) => titre),
}));

test.each(COMBINAISONS)('les seuls blocs qui ont des données : $presents', async ({ presents }) => {
  servir(Object.assign({}, ...BLOCS.filter(({ titre }) => !presents.includes(titre)).map(({ vide }) => vide)));

  const html = await rendre();

  expect(titresDesBlocs(html)).toEqual(presents);
  for (const { titre, classe } of BLOCS) expect(html.includes(classe)).toBe(presents.includes(titre));
  // La grille des trois blocs du milieu n'existe pas vide
  const grille = presents.some((titre) => ['À propos', 'Tournois à venir', 'Communautés'].includes(titre));
  expect(html.includes('p-jeu__blocs')).toBe(grille);
});

test.each([
  ['fr', 3, 0, ['tournois organisés']],
  ['fr', 0, 2, ['communautés']],
  ['fr', 1, 1, ['tournoi organisé', 'communauté']],
  ['en', 1, 1, ['tournament held', 'community']],
])(
  'chiffres (%s, %i et %i) : une tuile claire par chiffre non nul',
  async (langue, tournois, communautes, libelles) => {
    servir({ chiffres: { tournois, joueurs: 0, teams: 0, communautes } });

    const html = await rendre(langue);

    expect([...html.matchAll(/c-stat-tile__libelle">([^<]*)/g)].map(([, libelle]) => libelle)).toEqual(libelles);
    expect(compte(html, /c-stat-tile--clair/g)).toBe(libelles.length);
  },
);

test('les listes reçoivent les données de la fiche', async () => {
  const html = await rendre();

  expect(html).toContain('c-tournament-list--a-venir');
  expect(html).toContain('c-tournament-list--passes');
  expect(html).toContain('c-community-list');
  expect(html).toContain('86 membres');
});

test('registre fermé : aucun « Voir tout », aucun lien de tournoi ni de communauté', async () => {
  const html = await rendre();

  expect(html).not.toMatch(/p-jeu__tout|href="\/(en\/)?(tournois|communautes)/);
});

const liensVoirTout = (html: string) =>
  [...html.matchAll(/<a class="p-jeu__tout" href="([^"]*)">(.*?)<\/a>/g)].map(([, adresse, contenu]) => [
    adresse,
    contenu!.replace(/<span aria-hidden="true">.*?<\/span>/g, '').replace(/<[^>]+>/g, ''),
  ]);

test.each([
  ['fr', '', ['Voir tout, Tournois à venir', 'Voir tout, Communautés', 'Voir tout, Tournois passés']],
  ['en', '/en', ['See all, Upcoming tournaments', 'See all, Communities', 'See all, Past tournaments']],
])('pages ouvertes (%s) : liens et « Voir tout » aux noms distincts', async (langue, prefixe, noms) => {
  ouvrir(true);

  const html = await rendre(langue);

  expect(liensVoirTout(html)).toEqual([
    [`${prefixe}/tournois`, noms[0]],
    [`${prefixe}/communautes`, noms[1]],
    [`${prefixe}/tournois`, noms[2]],
  ]);
  expect(html).toContain(`href="${prefixe}/tournois/etape-3"`);
  expect(html).toContain(`href="${prefixe}/tournois/etape-2"`);
  expect(html).toContain(`href="${prefixe}/communautes/tekken-parakou"`);
});

test.each([
  [true, false, ['/tournois', '/tournois']],
  [false, true, ['/communautes']],
])('tournois %s, communautés %s : chaque famille suit sa page', async (tournois, communautes, adresses) => {
  ouvrir(tournois, communautes);

  expect(liensVoirTout(await rendre()).map(([adresse]) => adresse)).toEqual(adresses);
});

test('jeu désactivé : la phrase de remplacement, sans la mention officielle', async () => {
  servir({ actif: false });

  const html = await rendre();

  expect(html).toContain('Ce jeu ne fait plus partie des titres officiels.');
  expect(html).not.toContain('Titre officiel FBSE');
});

describe('contenu non traduit sous /en', () => {
  test('genre et présentation en français : une seule mention, présentation en lang="fr"', async () => {
    const html = await rendre('en');

    expect(compte(html, /c-lang-notice/g)).toBe(1);
    expect(html).toContain('<p class="p-jeu__presentation" lang="fr">Jeu de combat en trois dimensions.</p>');
  });

  test('un seul tournoi en français : une seule mention', async () => {
    servir({ langue: 'en', passes: [], a_venir: FICHE.a_venir });

    const html = await rendre('en');

    expect(compte(html, /c-lang-notice/g)).toBe(1);
    expect(html).toContain('<p class="p-jeu__presentation">');
  });

  test('tout traduit : ni mention ni lang', async () => {
    traduite = true;

    const html = await rendre('en');

    expect(html).not.toContain('c-lang-notice');
    expect(html).not.toContain('lang="fr"');
  });
});

test('jeu absent de l’API : notFound, pour la page et ses métadonnées', async () => {
  fiche.statut = 404;
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(PageJeu(proprietes())).rejects.toMatchObject(introuvable);
  await expect(generateMetadata(proprietes())).rejects.toMatchObject(introuvable);
});

test.each([
  ['fr', '', 'Jeu', 'Page du jeu indisponible', 'Réessayer'],
  ['en', '/en', 'Game', 'Game page unavailable', 'Try again'],
])('panne (%s) : non indexée, « Réessayer » vers la fiche', async (langue, prefixe, titre, message, bouton) => {
  fiche.statut = 500;

  const html = await rendre(langue);

  expect(html).toMatch(new RegExp(`<h1[^>]*>${titre}</h1>`));
  expect(html).toContain(message);
  expect(html).toContain('c-error-state');
  expect(html).toContain('<meta name="robots" content="noindex"/>');
  expect(html).toMatch(new RegExp(`<a [^>]*href="${prefixe}/jeux/tekken-8"[^>]*>${bouton}</a>`));
  expect(await generateMetadata(proprietes(langue))).toEqual({ title: titre });
});

describe('métadonnées', () => {
  test('titre, description de la présentation, canonique et aperçu du visuel', async () => {
    servir({ image: IMAGE });

    expect(await generateMetadata(proprietes('en'))).toMatchObject({
      title: 'Tekken 8 — Games',
      description: 'Jeu de combat en trois dimensions.',
      alternates: { canonical: 'https://fbse.bj/en/jeux/tekken-8' },
      openGraph: {
        locale: 'fr_FR',
        images: [{ url: 'https://fbse.bj/media/v.jpg', alt: 'Tekken 8 key art' }],
      },
    });
  });

  test('sans présentation : le texte général', async () => {
    servir({ presentation: '' });

    expect((await generateMetadata(proprietes())).description).toBe(
      'Tekken 8 au Bénin : la page du jeu à la Fédération Béninoise des Sports Électroniques.',
    );
  });

  test('sans visuel, même avec bannière et logo : l’image du site', async () => {
    servir({ banniere: IMAGE, logo: IMAGE });

    expect((await generateMetadata(proprietes())).openGraph).toMatchObject({
      images: [{ url: 'https://fbse.bj/partage/defaut.jpg', alt: 'Tekken 8' }],
    });
  });

  test('la locale suit la langue servie, et un jeu désactivé reste indexable', async () => {
    traduite = true;
    servir({ actif: false });

    const metadonnees = await generateMetadata(proprietes('en'));

    expect(metadonnees.openGraph).toMatchObject({ locale: 'en_GB' });
    expect(metadonnees.robots).toBeUndefined();
  });
});

test('une langue inconnue répond 404 sans rien demander', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(PageJeu(proprietes('de'))).rejects.toMatchObject(introuvable);
  await expect(generateMetadata(proprietes('de'))).rejects.toMatchObject(introuvable);
  expect(demandes).toEqual([]);
});
