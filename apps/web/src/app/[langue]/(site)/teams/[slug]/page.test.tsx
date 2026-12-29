import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { FicheTeam } from '@/api/fiche-team';
import { PAGES } from '@/config/navigation';
import PageTeam, { generateMetadata } from './page';

const JEU = { slug: 'tekken-8', nom: 'Tekken 8', code: 'TK8' };
const JOUEUR = { slug: 'kpakpato', pseudo: 'Kpakpato', nom: null, image: null };
const ROLE = { role: 'joueur' as const, capitaine: false, jeu: JEU };
const FICHE: FicheTeam = {
  slug: 'cotonou-titans',
  nom: 'Cotonou Titans',
  tag: 'CTN',
  logo: null,
  ville: 'Cotonou',
  departement: { cle: 'littoral', nom: 'Littoral' },
  jeux: [JEU],
  creation: '2025-01',
  club: null,
  membres: 8,
  non_affiches: 1,
  effectif: [{ joueur: JOUEUR, roles: [ROLE], depuis: '2026-01' }],
  passages: [{ ...ROLE, joueur: JOUEUR, entree: '2026-01', sortie: null }],
  absents_historique: 0,
  lien: { prefixe: 'e', code: 'ctn' },
  tournois: { nombre: 0, derniers: [] },
};
const LIEN = {
  prefixe: 'e',
  code: 'ctn',
  adresse_courte: 'https://fbse.bj/e/ctn',
  page: '/teams/cotonou-titans',
  titre: 'Cotonou Titans',
  surtitre: 'Team',
  langue: 'fr',
};
const IMAGE = {
  adresse: 'https://images.test/logo-team.webp',
  largeur: 800,
  hauteur: 800,
  partage: 'https://images.test/logo-team.jpg',
  declinaisons: [],
};

let serveur: Server;
let demandes: string[];
let fiche: { statut: number; corps: FicheTeam };
let lien: { statut: number };

const DISPONIBLES = {
  joueurs: PAGES.joueurs.disponible,
  teams: PAGES.teams.disponible,
  associations: PAGES.associations.disponible,
};

beforeEach(async () => {
  demandes = [];
  fiche = { statut: 200, corps: FICHE };
  lien = { statut: 200 };
  PAGES.joueurs.disponible = true;
  PAGES.teams.disponible = true;
  serveur = createServer((requete, sortie) => {
    demandes.push(requete.url!);
    const estLien = requete.url!.startsWith('/api/v1/liens/');
    sortie
      .writeHead(estLien ? lien.statut : fiche.statut, { 'Content-Type': 'application/json' })
      .end(JSON.stringify(estLien ? LIEN : fiche.corps));
  });
  await new Promise<void>((pret) => serveur.listen(0, '127.0.0.1', pret));
  vi.stubEnv('API_URL', `http://127.0.0.1:${(serveur.address() as AddressInfo).port}`);
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  PAGES.joueurs.disponible = DISPONIBLES.joueurs;
  PAGES.teams.disponible = DISPONIBLES.teams;
  PAGES.associations.disponible = DISPONIBLES.associations;
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  serveur.closeAllConnections();
  serveur.close();
});

const proprietes = (langue = 'fr', slug = 'cotonou-titans') => ({ params: Promise.resolve({ langue, slug }) });
const rendre = async (langue = 'fr') => renderToStaticMarkup(await PageTeam(proprietes(langue)));
// Le panneau Partager, fermé, porte son propre titre : il n'est pas un bloc de la page
const titres = (html: string) =>
  [...html.replace(/<dialog[\s\S]*?<\/dialog>/g, '').matchAll(/<h2[^>]*>(.*?)<\/h2>/g)].map(([, titre]) => titre);
const servir = (autres: Partial<FicheTeam>) => {
  fiche = { statut: 200, corps: { ...FICHE, ...autres } };
};
const compte = (html: string, texte: string) => html.split(texte).length - 1;

test('demande la fiche puis son lien court', async () => {
  await rendre('en');

  expect(demandes).toEqual(['/api/v1/teams/cotonou-titans?langue=en', '/api/v1/liens/e/ctn?langue=en']);
});

test.each([
  ['fr', 'Accueil', '/', '/teams'],
  ['en', 'Home', '/en', '/en/teams'],
])('le fil et un seul titre de page en %s', async (langue, accueil, racine, annuaire) => {
  const html = await rendre(langue);

  expect(html).toContain('<main class="p-team">');
  expect(html).toContain(`<a class="c-breadcrumb__lien" href="${racine}">${accueil}</a>`);
  expect(html).toContain(`<a class="c-breadcrumb__lien" href="${annuaire}">Teams</a>`);
  expect(html).toContain('<span class="c-breadcrumb__texte" aria-current="page">Cotonou Titans</span>');
  expect(html.match(/<h1[^>]*>/g)).toHaveLength(1);
});

test('le partage est dans l’en-tête seul', async () => {
  const html = await rendre();

  expect(html).toContain('c-team-header__actions');
  expect(html).not.toContain('c-share-card');
});

const COMBINAISONS = [8, 0].flatMap((membres) =>
  [true, false].flatMap((passages) => [2, 0].map((absents) => ({ membres, passages, absents }))),
);

test.each(COMBINAISONS)(
  'blocs : $membres membres, passages $passages, $absents absents',
  async ({ membres, passages, absents }) => {
    servir({
      membres,
      non_affiches: 0,
      effectif: membres ? FICHE.effectif : [],
      passages: passages ? FICHE.passages : [],
      absents_historique: absents,
    });
    const effectif = membres > 0;
    const historique = passages || absents > 0;

    const html = await rendre();

    expect(titres(html)).toEqual(
      [effectif && 'Effectif actuel', historique && 'Historique des passages'].filter(Boolean),
    );
    expect(html.includes('p-team__effectif')).toBe(effectif);
    expect(html.includes('p-team__historique')).toBe(historique);
    expect(html.includes('p-team__blocs')).toBe(effectif || historique);
  },
);

test('les membres non affichés sont dits une fois', async () => {
  const html = await rendre();

  expect(compte(html, '8\u00a0membres, dont 1\u00a0non affiché')).toBe(1);
});

test('sans membre retenu, aucun « dont »', async () => {
  servir({ non_affiches: 0 });

  const html = await rendre();

  expect(compte(html, '8\u00a0membres')).toBe(1);
  expect(html).not.toContain('dont');
});

test('tous non affichés : le nombre, aucune carte, l’historique réduit à sa phrase', async () => {
  servir({ membres: 2, non_affiches: 2, effectif: [], passages: [], absents_historique: 2 });

  const html = await rendre();

  expect(compte(html, '2\u00a0membres, tous non affichés')).toBe(1);
  expect(html).not.toContain('c-roster__liste');
  expect(html).not.toContain('<table');
  expect(compte(html, '2\u00a0personnes ne figurent pas dans cet historique.')).toBe(1);
});

test.each([
  ['fr', '/joueurs/kpakpato'],
  ['en', '/en/joueurs/kpakpato'],
])('liens vers les profils en %s, seulement registre ouvert', async (langue, adresse) => {
  expect(await rendre(langue)).toContain(`href="${adresse}"`);

  PAGES.joueurs.disponible = false;

  expect(await rendre(langue)).not.toContain('/joueurs/');
});

const CLUB = { slug: 'cotonou-esports-club', nom: 'Cotonou Esports Club', sigle: 'CEC' };

test.each([
  ['fr', '/associations/cotonou-esports-club'],
  ['en', '/en/associations/cotonou-esports-club'],
])('le club (%s) : lié à sa fiche une fois « associations » ouvert, écrit sans lien sinon', async (langue, adresse) => {
  servir({ club: CLUB });
  const versAssociations = (html: string) =>
    [...html.matchAll(/ href="([^"]*)"/g)].map(([, href]) => href!).filter((href) => href.includes('/associations'));

  PAGES.associations.disponible = false;
  const ferme = await rendre(langue);
  expect(ferme).toContain(CLUB.nom);
  expect(versAssociations(ferme)).toEqual([]);

  PAGES.associations.disponible = true;

  expect(versAssociations(await rendre(langue))).toEqual([adresse]);
});

test('sans club : aucune mention ni lien, même « associations » ouvert', async () => {
  PAGES.associations.disponible = true;

  const html = await rendre();

  expect(html).not.toContain('Club');
  expect(html).not.toContain('/associations');
});

test.each([404, 500])('lien court en échec (%i) : la page complète, sans « Partager »', async (statut) => {
  lien = { statut };

  const html = await rendre();

  expect(titres(html)).toEqual(['Effectif actuel', 'Historique des passages']);
  expect(html).not.toContain('c-team-header__actions');
});

test('team absente : 404, sans demander le lien', async () => {
  fiche.statut = 404;

  await expect(rendre()).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404');
  await expect(generateMetadata(proprietes())).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404');
  expect(demandes.filter((chemin) => chemin.includes('liens'))).toEqual([]);
});

test.each([
  ['fr', '', 'Page de la team indisponible', 'Réessayer'],
  ['en', '/en', 'Team page unavailable', 'Try again'],
])('panne en %s : 200 non indexé, lisible et réessayable', async (langue, prefixe, message, bouton) => {
  fiche.statut = 500;

  const html = await rendre(langue);

  expect(html).toContain('<meta name="robots" content="noindex"/>');
  expect(html.match(/<h1[^>]*>/g)).toHaveLength(1);
  expect(html).toContain('c-error-state');
  expect(html).toContain(message);
  expect(html).toMatch(new RegExp(`<a [^>]*href="${prefixe}/teams/cotonou-titans"[^>]*>${bouton}</a>`));
  expect(Object.keys(await generateMetadata(proprietes(langue)))).toEqual(['title']);
});

test.each([
  [
    'fr',
    'La page de la team Cotonou Titans\u00a0: effectif et historique des passages.',
    'https://fbse.bj/teams/cotonou-titans',
  ],
  ['en', 'Cotonou Titans team page: roster and history.', 'https://fbse.bj/en/teams/cotonou-titans'],
])('métadonnées en %s, avec l’image du site et jamais le logo', async (langue, description, adresse) => {
  servir({ logo: IMAGE });

  const balises = await generateMetadata(proprietes(langue));

  expect(balises.title).toBe('Cotonou Titans [CTN] — Teams');
  expect(balises.description).toBe(description);
  expect(balises.alternates?.canonical).toBe(adresse);
  expect(balises.openGraph?.images).toEqual([
    {
      url: 'https://fbse.bj/partage/defaut.jpg',
      width: 1200,
      height: 630,
      type: 'image/jpeg',
      alt: 'Cotonou Titans',
    },
  ]);
  expect(JSON.stringify(balises)).not.toContain('logo-team');
});

test('langue inconnue : 404', async () => {
  await expect(rendre('de')).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404');
});

test('le nom d’un joueur est dans l’effectif et l’historique, ni dans le fil ni dans les métadonnées', async () => {
  const joueur = { ...JOUEUR, nom: 'Rodrigue Ahouansou' };
  servir({
    effectif: [{ joueur, roles: [ROLE], depuis: '2026-01' }],
    passages: [{ ...ROLE, joueur, entree: '2026-01', sortie: null }],
  });

  const html = await rendre();

  expect(html).toContain('<span class="c-roster__nom">Rodrigue Ahouansou</span>');
  expect(html).toContain('<span class="c-history-table__nom-joueur">Rodrigue Ahouansou</span>');
  expect(compte(html, 'Ahouansou')).toBe(2);
  expect(JSON.stringify(await generateMetadata(proprietes()))).not.toContain('Ahouansou');
});

const TOURNOI = {
  slug: 'coupe',
  nom: 'Coupe fictive',
  langue: 'fr' as const,
  debut: '2026-11-14',
  fin: '2026-11-14',
  statut: 'termine' as const,
  jeux: [],
  team: null,
};
const JOUES = { nombre: 12, derniers: [TOURNOI] };

test('sans tournoi : ni titre, ni section, ni « Voir tout »', async () => {
  const html = await rendre();

  expect(titres(html)).not.toContain('Tournois');
  expect(html).not.toContain('__tournois');
  expect(html).not.toContain('Voir tout');
});

test.each([
  ['fr', '', 'Voir tout', 'Voir tout\u00a0: les tournois de Cotonou Titans'],
  ['en', '/en', 'View all', 'View all: Cotonou Titans’s tournaments'],
])(
  'le bloc des tournois en %s : la liste, puis « Voir tout » vers la page paginée',
  async (langue, prefixe, texte, nom) => {
    servir({ tournois: JOUES });

    const html = await rendre(langue);

    expect(titres(html)).toContain(langue === 'fr' ? 'Tournois' : 'Tournaments');
    expect(html).toContain('c-played-tournaments');
    expect(html).toContain('Coupe fictive');
    expect(html).toMatch(new RegExp(`<a [^>]*href="${prefixe}/teams/cotonou-titans/tournois"[^>]*>${texte}</a>`));
    expect(html).toContain(`aria-label="${nom}"`);
  },
);

test('registre des tournois fermé : aucun lien vers un tournoi ; ouvert : un lien vers sa fiche', async () => {
  servir({ tournois: JOUES });
  const ouvert = PAGES.tournois.disponible;
  try {
    PAGES.tournois.disponible = false;
    expect(await rendre()).not.toContain('href="/tournois');
    expect(await rendre('en')).not.toContain('href="/en/tournois');

    PAGES.tournois.disponible = true;
    expect(await rendre()).toContain('href="/tournois/coupe"');
    expect(await rendre('en')).toContain('href="/en/tournois/coupe"');
  } finally {
    PAGES.tournois.disponible = ouvert;
  }
});

test('des tournois sans effectif ni historique : le bloc seul', async () => {
  servir({ membres: 0, non_affiches: 0, effectif: [], passages: [], absents_historique: 0, tournois: JOUES });

  const html = await rendre();

  expect(titres(html)).toEqual(['Tournois']);
  expect(html).toContain('p-team__blocs');
});

test('les tournois viennent après l’historique', async () => {
  servir({ tournois: JOUES });

  expect(titres(await rendre())).toEqual(['Effectif actuel', 'Historique des passages', 'Tournois']);
});
