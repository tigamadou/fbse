import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { FicheJoueur } from '@/api/fiche-joueur';
import { PAGES } from '@/config/navigation';
import PageJoueur, { generateMetadata } from './page';

const JEU = { slug: 'tekken-8', nom: 'Tekken 8', code: 'TK8' };
const TEAM = { slug: 'cotonou-titans', nom: 'Cotonou Titans', tag: 'CTN' };
const FICHE: FicheJoueur = {
  slug: 'kpakpato',
  pseudo: 'Kpakpato',
  nom: null,
  image: null,
  departement: { cle: 'littoral', nom: 'Littoral' },
  jeux: [JEU],
  depuis: '2025-03',
  teams: [TEAM],
  gamertags: [{ plateforme: 'Steam', identifiant: 'kpakpato' }],
  passages: [{ team: TEAM, role: 'joueur', capitaine: true, jeu: JEU, entree: '2026-01', sortie: null }],
  lien: { prefixe: 'j', code: 'kpakpato' },
  tournois: { nombre: 0, derniers: [] },
};
const LIEN = {
  prefixe: 'j',
  code: 'kpakpato',
  adresse_courte: 'https://fbse.bj/j/kpakpato',
  page: '/joueurs/kpakpato',
  titre: 'Kpakpato',
  surtitre: 'Profil joueur',
  langue: 'fr',
};
const IMAGE = {
  adresse: 'https://images.test/photo-joueur.webp',
  largeur: 800,
  hauteur: 800,
  partage: 'https://images.test/photo-joueur.jpg',
  declinaisons: [],
};

let serveur: Server;
let demandes: string[];
let fiche: { statut: number; corps: FicheJoueur };
let lien: { statut: number };

const DISPONIBLES = { joueurs: PAGES.joueurs.disponible, teams: PAGES.teams.disponible };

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
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  serveur.closeAllConnections();
  serveur.close();
});

const proprietes = (langue = 'fr', slug = 'kpakpato') => ({ params: Promise.resolve({ langue, slug }) });
const rendre = async (langue = 'fr') => renderToStaticMarkup(await PageJoueur(proprietes(langue)));
// Le panneau Partager, fermé, porte son propre titre : il n'est pas un bloc de la page
const titres = (html: string) =>
  [...html.replace(/<dialog[\s\S]*?<\/dialog>/g, '').matchAll(/<h2[^>]*>(.*?)<\/h2>/g)].map(([, titre]) => titre);
const servir = (autres: Partial<FicheJoueur>) => {
  fiche = { statut: 200, corps: { ...FICHE, ...autres } };
};

test('demande la fiche puis son lien court', async () => {
  await rendre('en');

  expect(demandes).toEqual(['/api/v1/joueurs/kpakpato?langue=en', '/api/v1/liens/j/kpakpato?langue=en']);
});

test.each([
  ['fr', 'Accueil', 'Joueurs', '/', '/joueurs'],
  ['en', 'Home', 'Players', '/en', '/en/joueurs'],
])('le fil et un seul titre de page en %s', async (langue, accueil, joueurs, racine, annuaire) => {
  const html = await rendre(langue);

  expect(html).toContain('<main class="p-joueur">');
  expect(html).toContain(`<a class="c-breadcrumb__lien" href="${racine}">${accueil}</a>`);
  expect(html).toContain(`<a class="c-breadcrumb__lien" href="${annuaire}">${joueurs}</a>`);
  expect(html).toContain('<span class="c-breadcrumb__texte" aria-current="page">Kpakpato</span>');
  expect(html.match(/<h1[^>]*>/g)).toHaveLength(1);
});

const COMBINAISONS = [true, false].flatMap((passages) =>
  [true, false].flatMap((gamertags) => [true, false].map((partage) => ({ passages, gamertags, partage }))),
);

test.each(COMBINAISONS)(
  'blocs : passages $passages, gamertags $gamertags, partage $partage',
  async ({ passages, gamertags, partage }) => {
    servir({ passages: passages ? FICHE.passages : [], gamertags: gamertags ? FICHE.gamertags : [] });
    lien = { statut: partage ? 200 : 404 };

    const html = await rendre();

    expect(titres(html)).toEqual(
      [passages && 'Teams', gamertags && 'Gamertags', partage && 'Partager ce profil'].filter(Boolean),
    );
    expect(html.includes('p-joueur__passages')).toBe(passages);
    expect(html.includes('c-history-table')).toBe(passages);
    expect(html.includes('c-gamertags')).toBe(gamertags);
    expect(html.includes('c-share-card')).toBe(partage);
    expect(html.includes('p-joueur__cote')).toBe(gamertags || partage);
    expect(html.includes('p-joueur__blocs')).toBe(passages || gamertags || partage);
    expect(html).not.toMatch(/<(div|section)[^>]*><\/\1>(?!<)/);
    expect(html).not.toContain('<div class="p-joueur__cote"></div>');
    expect(html).not.toContain('p-joueur__blocs"></div>');
  },
);

test.each([404, 410, 500])('lien court en échec (%i) : la page complète, sans QR ni « Partager »', async (statut) => {
  lien = { statut };

  const html = await rendre();

  expect(titres(html)).toEqual(['Teams', 'Gamertags']);
  expect(html).not.toContain('c-share-card');
  expect(html).not.toContain('c-profile-header__actions');
});

test.each([
  ['fr', '/teams/cotonou-titans'],
  ['en', '/en/teams/cotonou-titans'],
])('liens vers les teams en %s, seulement registre ouvert', async (langue, adresse) => {
  expect(await rendre(langue)).toContain(`href="${adresse}"`);

  PAGES.teams.disponible = false;

  expect(await rendre(langue)).not.toContain('/teams/');
});

test('profil absent : 404, sans demander le lien', async () => {
  fiche.statut = 404;

  await expect(rendre()).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404');
  await expect(generateMetadata(proprietes())).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404');
  expect(demandes.filter((chemin) => chemin.includes('liens'))).toEqual([]);
});

test.each([
  ['fr', '', 'Profil indisponible', 'Réessayer'],
  ['en', '/en', 'Profile unavailable', 'Try again'],
])('panne en %s : 200 non indexé, lisible et réessayable', async (langue, prefixe, message, bouton) => {
  fiche.statut = 500;

  const html = await rendre(langue);

  expect(html).toContain('<meta name="robots" content="noindex"/>');
  expect(html.match(/<h1[^>]*>/g)).toHaveLength(1);
  expect(html).toContain('c-error-state');
  expect(html).toContain(message);
  expect(html).toMatch(new RegExp(`<a [^>]*href="${prefixe}/joueurs/kpakpato"[^>]*>${bouton}</a>`));
  expect(Object.keys(await generateMetadata(proprietes(langue)))).toEqual(['title']);
});

test.each([
  [
    'fr',
    'Kpakpato — Joueurs',
    'Profil de Kpakpato à la Fédération Béninoise des Sports Électroniques.',
    'https://fbse.bj/joueurs/kpakpato',
    'fr_FR',
  ],
  [
    'en',
    'Kpakpato — Players',
    'Profile of Kpakpato at the Benin Esports Federation.',
    'https://fbse.bj/en/joueurs/kpakpato',
    'en_GB',
  ],
])(
  'métadonnées en %s, avec l’image du site et jamais la photo',
  async (langue, titre, description, adresse, locale) => {
    servir({ image: IMAGE });

    const balises = await generateMetadata(proprietes(langue));

    expect(balises).toEqual({
      title: titre,
      description,
      alternates: {
        canonical: adresse,
        languages: {
          fr: 'https://fbse.bj/joueurs/kpakpato',
          en: 'https://fbse.bj/en/joueurs/kpakpato',
          'x-default': 'https://fbse.bj/joueurs/kpakpato',
        },
      },
      openGraph: {
        siteName: 'FBSE',
        url: adresse,
        title: titre,
        description,
        locale,
        type: 'website',
        images: [
          { url: 'https://fbse.bj/partage/defaut.jpg', width: 1200, height: 630, type: 'image/jpeg', alt: 'Kpakpato' },
        ],
      },
      twitter: {
        card: 'summary_large_image',
        title: titre,
        description,
        images: ['https://fbse.bj/partage/defaut.jpg'],
      },
    });
    expect(JSON.stringify(balises)).not.toContain('photo-joueur');
  },
);

test('langue inconnue : 404', async () => {
  await expect(rendre('de')).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404');
});

test.each([
  ['fr', 'Profil de Kpakpato (Rodrigue Ahouansou) à la Fédération Béninoise des Sports Électroniques.'],
  ['en', 'Profile of Kpakpato (Rodrigue Ahouansou) at the Benin Esports Federation.'],
])('en %s, seule la description nomme le joueur', async (langue, description) => {
  servir({ nom: 'Rodrigue Ahouansou' });

  const balises = await generateMetadata(proprietes(langue));

  expect(balises.description).toBe(description);
  expect(balises.openGraph?.description).toBe(description);
  expect(balises.twitter?.description).toBe(description);
  expect(balises.title).not.toContain('Ahouansou');
  expect(JSON.stringify(balises.openGraph?.images)).toContain('"alt":"Kpakpato"');
  const html = await rendre(langue);
  expect(html).toContain('<p class="c-profile-header__nom">Rodrigue Ahouansou</p>');
  expect(html).toContain('<span class="c-breadcrumb__texte" aria-current="page">Kpakpato</span>');
});

const TOURNOI = {
  slug: 'coupe',
  nom: 'Coupe fictive',
  langue: 'fr' as const,
  debut: '2026-11-14',
  fin: '2026-11-14',
  statut: 'termine' as const,
  jeux: [],
  team: TEAM,
};
const JOUES = { nombre: 12, derniers: [TOURNOI] };

test('sans tournoi : ni titre, ni section, ni « Voir tout »', async () => {
  const html = await rendre();

  expect(titres(html)).not.toContain('Tournois');
  expect(html).not.toContain('__tournois');
  expect(html).not.toContain('Voir tout');
});

test.each([
  ['fr', '', 'Voir tout', 'Voir tout\u00a0: les tournois de Kpakpato'],
  ['en', '/en', 'View all', 'View all: Kpakpato’s tournaments'],
])(
  'le bloc des tournois en %s : la liste, puis « Voir tout » vers la page paginée',
  async (langue, prefixe, texte, nom) => {
    servir({ tournois: JOUES });

    const html = await rendre(langue);

    expect(titres(html)).toContain(langue === 'fr' ? 'Tournois' : 'Tournaments');
    expect(html).toContain('c-played-tournaments');
    expect(html).toContain('Coupe fictive');
    expect(html).toMatch(new RegExp(`<a [^>]*href="${prefixe}/joueurs/kpakpato/tournois"[^>]*>${texte}</a>`));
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

test('des tournois sans passage ni gamertag : le bloc seul, dans le conteneur principal', async () => {
  servir({ passages: [], gamertags: [], tournois: JOUES });
  lien = { statut: 404 };

  const html = await rendre();

  expect(titres(html)).toEqual(['Tournois']);
  expect(html).toContain('p-joueur__principal');
  expect(html).not.toContain('p-joueur__passages');
  expect(html).not.toContain('p-joueur__cote');
});

test.each([true, false])(
  'tournois après les passages (%s) ; sans les deux, aucun conteneur principal',
  async (avec) => {
    servir({ passages: avec ? FICHE.passages : [], tournois: avec ? JOUES : { nombre: 0, derniers: [] } });

    const html = await rendre();

    expect(titres(html)).toEqual([...(avec ? ['Teams', 'Tournois'] : []), 'Gamertags', 'Partager ce profil']);
    expect(html.includes('p-joueur__principal')).toBe(avec);
  },
);

test('la team qui alignait a son lien', async () => {
  servir({ passages: [], teams: [], tournois: JOUES });

  expect(await rendre()).toContain('href="/teams/cotonou-titans"');
});
