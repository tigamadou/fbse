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
  chiffres: { tournois: 5, joueurs: 12, teams: 4, communautes: 2 },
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
  teams: [{ slug: 'cotonou-titans', nom: 'Cotonou Titans', tag: 'CTN', logo: null, ville: 'Cotonou', membres: 8 }],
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
  ouvrirProfils(false);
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

/** Ouvre ou ferme les pages des teams et des joueurs, quel que soit le registre. */
function ouvrirProfils(teams: boolean, joueurs = teams) {
  vi.spyOn(PAGES.teams, 'disponible', 'get').mockReturnValue(teams);
  vi.spyOn(PAGES.joueurs, 'disponible', 'get').mockReturnValue(joueurs);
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
  expect(titresDesBlocs(html)).toHaveLength(6);
});

const BLOCS = [
  {
    titre: 'Chiffres',
    classe: 'p-jeu__chiffres',
    vide: { chiffres: { tournois: 0, joueurs: 0, teams: 0, communautes: 0 } },
  },
  { titre: 'À propos', classe: 'p-jeu__a-propos', vide: { presentation: '' } },
  { titre: 'Tournois à venir', classe: 'p-jeu__a-venir', vide: { a_venir: [] } },
  { titre: 'Teams actives', classe: 'p-jeu__teams', vide: { teams: [] } },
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
  // La grille des blocs du milieu n'existe pas vide
  const grille = presents.some((titre) =>
    ['À propos', 'Tournois à venir', 'Teams actives', 'Communautés'].includes(titre),
  );
  expect(html.includes('p-jeu__blocs')).toBe(grille);
});

const CHIFFRES = ['tournois', 'joueurs', 'teams', 'communautes'] as const;
const LIBELLES = {
  fr: {
    tournois: ['tournoi organisé', 'tournois organisés'],
    joueurs: ['joueur', 'joueurs'],
    teams: ['team', 'teams'],
    communautes: ['communauté', 'communautés'],
  },
  en: {
    tournois: ['tournament held', 'tournaments held'],
    joueurs: ['player', 'players'],
    teams: ['team', 'teams'],
    communautes: ['community', 'communities'],
  },
};
const libellesDe = (html: string) => [...html.matchAll(/c-stat-tile__libelle">([^<]*)/g)].map(([, libelle]) => libelle);
/** Les quinze sous-ensembles non vides des quatre chiffres. */
const SOUS_ENSEMBLES = Array.from({ length: 2 ** CHIFFRES.length - 1 }, (_, masque) => ({
  presents: CHIFFRES.filter((_cle, rang) => (masque + 1) & (1 << rang)),
}));

describe.each(['fr', 'en'] as const)('chiffres (%s)', (langue) => {
  test.each(SOUS_ENSEMBLES)('une tuile claire par chiffre non nul, dans l’ordre : $presents', async ({ presents }) => {
    const chiffres = { tournois: 0, joueurs: 0, teams: 0, communautes: 0 };
    for (const cle of presents) chiffres[cle] = 2;
    servir({ chiffres });

    const html = await rendre(langue);

    expect(libellesDe(html)).toEqual(presents.map((cle) => LIBELLES[langue][cle][1]));
    expect(compte(html, /c-stat-tile--clair/g)).toBe(presents.length);
  });

  test('au singulier', async () => {
    servir({ chiffres: { tournois: 1, joueurs: 1, teams: 1, communautes: 1 } });

    expect(libellesDe(await rendre(langue))).toEqual(CHIFFRES.map((cle) => LIBELLES[langue][cle][0]));
  });
});

test('les listes reçoivent les données de la fiche', async () => {
  const html = await rendre();

  expect(html).toContain('c-tournament-list--a-venir');
  expect(html).toContain('c-tournament-list--passes');
  expect(html).toContain('c-community-list');
  expect(html).toContain('86 membres');
  expect(html).toContain('c-team-list');
  expect(html).toContain('8\u00a0membres');
});

test('registre fermé : aucun « Voir tout », aucun lien de tournoi ni de communauté', async () => {
  const html = await rendre();

  expect(html).not.toMatch(/p-jeu__tout|href="\/(en\/)?(tournois|communautes|teams|joueurs)/);
});

const liensVoirTout = (html: string) =>
  [...html.matchAll(/<a class="p-jeu__tout" href="([^"]*)">(.*?)<\/a>/g)].map(([, adresse, contenu]) => [
    adresse!.replaceAll('&amp;', '&'),
    contenu!.replace(/<span aria-hidden="true">.*?<\/span>/g, '').replace(/<[^>]+>/g, ''),
  ]);

test.each([
  ['fr', '', ['Voir tout, Tournois à venir', 'Voir tout, Communautés', 'Voir tout, Tournois passés']],
  ['en', '/en', ['See all, Upcoming tournaments', 'See all, Communities', 'See all, Past tournaments']],
])('pages ouvertes (%s) : liens et « Voir tout » aux noms distincts', async (langue, prefixe, noms) => {
  ouvrir(true);

  const html = await rendre(langue);

  expect(liensVoirTout(html)).toEqual([
    [`${prefixe}/tournois?jeu=tekken-8`, noms[0]],
    [`${prefixe}/communautes?jeu=tekken-8`, noms[1]],
    [`${prefixe}/tournois?jeu=tekken-8&statut=termine`, noms[2]],
  ]);
  expect(html).toContain(`href="${prefixe}/tournois/etape-3"`);
  expect(html).toContain(`href="${prefixe}/tournois/etape-2"`);
  expect(html).toContain(`href="${prefixe}/communautes/tekken-parakou"`);
});

test.each([
  [true, false, ['/tournois?jeu=tekken-8', '/tournois?jeu=tekken-8&statut=termine']],
  [false, true, ['/communautes?jeu=tekken-8']],
])('tournois %s, communautés %s : chaque famille suit sa page', async (tournois, communautes, adresses) => {
  ouvrir(tournois, communautes);

  expect(liensVoirTout(await rendre()).map(([adresse]) => adresse)).toEqual(adresses);
});

test.each([
  ['fr', '', 'Voir tout, Teams actives'],
  ['en', '/en', 'See all, Active teams'],
])('page des teams ouverte (%s) : « Voir tout » filtré sur le jeu et vignette liée', async (langue, prefixe, nom) => {
  ouvrirProfils(true, false);

  const html = await rendre(langue);

  expect(liensVoirTout(html)).toEqual([[`${prefixe}/teams?jeu=tekken-8`, nom]]);
  expect(html).toContain(`href="${prefixe}/teams/cotonou-titans"`);
});

test('teams ouvert, jeu désactivé : pas de « Voir tout », le bloc et le lien de la vignette restent', async () => {
  ouvrirProfils(true, false);
  servir({ actif: false });

  const html = await rendre();

  expect(liensVoirTout(html)).toEqual([]);
  expect(html).toContain('p-jeu__teams');
  expect(html).toContain('href="/teams/cotonou-titans"');
});

test('communautés ouvertes, jeu désactivé : pas de « Voir tout », le bloc et les liens des lignes restent', async () => {
  ouvrir(false, true);
  servir({ actif: false });

  const html = await rendre();

  expect(liensVoirTout(html)).toEqual([]);
  expect(html).toContain('p-jeu__communautes');
  expect(html).toContain('href="/communautes/tekken-parakou"');
});

test('tout ouvert : « Voir tout » dans l’ordre des blocs', async () => {
  ouvrir(true);
  ouvrirProfils(true);

  expect(liensVoirTout(await rendre()).map(([adresse]) => adresse)).toEqual([
    '/tournois?jeu=tekken-8',
    '/teams?jeu=tekken-8',
    '/communautes?jeu=tekken-8',
    '/tournois?jeu=tekken-8&statut=termine',
  ]);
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

test('tournois ouverts, jeu désactivé : aucun « Voir tout » de tournois, les lignes gardent leur lien', async () => {
  ouvrir(true, false);
  servir({ actif: false });

  const html = await rendre();

  expect(liensVoirTout(html)).toEqual([]);
  expect(html).toContain('href="/tournois/etape-3"');
  expect(html).toContain('href="/tournois/etape-2"');
});
