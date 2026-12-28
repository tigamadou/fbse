import { readdir } from 'node:fs/promises';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import path from 'node:path';
import { NextRequest } from 'next/server';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
import { config, proxy } from './proxy';

const SITE = 'http://localhost:3400';
const passer = (chemin: string, headers?: Record<string, string>, method?: string) =>
  proxy(new NextRequest(`${SITE}${chemin}`, { headers, method }));
const reecriture = async (chemin: string) => (await passer(chemin)).headers.get('x-middleware-rewrite');

test.each([
  ['/classements?a=1', '/fr/classements?a=1'],
  ['/', '/fr'],
  ['/?a=1', '/fr?a=1'],
  ['/english', '/fr/english'],
  ['/d/otk3', '/fr/d/otk3'],
])('réécrit %s vers %s', async (chemin, cible) => {
  expect(await reecriture(chemin)).toBe(`${SITE}${cible}`);
});

test.each([
  ['/fr/contact?a=1&b=2', '/contact?a=1&b=2'],
  ['/fr', '/'],
  ['/fr?a=1', '/?a=1'],
  // Jamais de « //hôte », que le navigateur lirait comme un autre site
  ['/fr//exemple.org', '/exemple.org'],
])('redirige %s vers %s en 308', async (chemin, cible) => {
  const reponse = await passer(chemin);

  expect(reponse.status).toBe(308);
  expect(reponse.headers.get('location')).toBe(`${SITE}${cible}`);
});

test.each([
  '/en',
  '/en/classements',
  '/en?a=1',
  '/en/inconnu.png',
  '/icon.svg',
  '/qr/t/otk3.svg',
  '/contact/qr.svg',
  '/fonts/Geist-Bold.woff2',
  '/accueil/presentation-480.webp',
  '/partage/defaut.jpg',
  '/demo/photo-1-480.svg',
])('laisse passer %s', async (chemin) => {
  const reponse = await passer(chemin);

  expect(reponse.headers.get('x-middleware-next')).toBe('1');
  expect(reponse.headers.get('location')).toBeNull();
});

describe('adresse à extension sans fichier', () => {
  test.each(['/inconnu.png', '/inconnu.PNG', '/icon.png', '/favicon.ico', '/robots.txt', '/.env', '/en.png'])(
    '%s répond la 404 du site, en français',
    async (chemin) => {
      const reponse = await passer(chemin);

      expect(reponse.status).toBe(404);
      expect(reponse.headers.get('x-middleware-rewrite')).toBe(`${SITE}/fr/_fiche-introuvable`);
      expect(reponse.headers.get('x-middleware-request-x-fbse-langue')).toBe('fr');
    },
  );

  test('garde les paramètres, en GET comme en POST', async () => {
    for (const methode of ['GET', 'POST']) {
      const reponse = await passer('/inconnu.png?a=1', undefined, methode);

      expect(reponse.status).toBe(404);
      expect(reponse.headers.get('x-middleware-rewrite')).toBe(`${SITE}/fr/_fiche-introuvable?a=1`);
    }
  });

  const entrees = (dossier: string) => readdir(path.join(process.cwd(), dossier), { withFileTypes: true });

  const fichiers = async (dossier: string) =>
    (await entrees(dossier))
      .filter((entree) => entree.isFile() && !entree.name.startsWith('.'))
      .map((entree) => entree.name);

  /** Dossiers servis à la racine : ceux de « src/app/ », groupes « (x) » traversés. */
  const dossiersRacine = async (dossier: string): Promise<string[]> => {
    const noms = (await entrees(dossier)).filter((entree) => entree.isDirectory()).map((entree) => entree.name);
    const sous = await Promise.all(
      noms.map((nom) => (nom.startsWith('(') ? dossiersRacine(`${dossier}/${nom}`) : [nom])),
    );
    return sous.flat();
  };

  test('aucun fichier servi à la racine ne devient une 404', async () => {
    const application = await fichiers('src/app');
    const statiques = [...(await fichiers('public')), ...application.filter((nom) => !/\.(tsx?|scss)$/.test(nom))];

    expect(statiques).toContain('icon.svg');
    for (const nom of statiques) {
      expect((await passer(`/${nom}`)).headers.get('x-middleware-next'), nom).toBe('1');
    }
    // Un fichier de métadonnées généré (robots.ts, sitemap.ts…) est servi sous un autre nom : le déclarer au proxy
    const generes = /^(robots|sitemap|manifest|icon|apple-icon|opengraph-image|twitter-image)\d*\.(ts|tsx|js)$/;
    expect(application.filter((nom) => generes.test(nom))).toEqual([]);
    // Un gestionnaire de route (« robots.txt/route.ts ») sert l'adresse que porte le nom de son dossier
    for (const nom of (await dossiersRacine('src/app')).filter((dossier) => /\.[a-z0-9]+$/i.test(dossier))) {
      expect((await passer(`/${nom}`)).headers.get('x-middleware-next'), nom).toBe('1');
    }
  });
});

describe('porte des démonstrations', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  const demonstrations = ['', '/en', '/fr'].flatMap((prefixe) =>
    ['/demo', '/demo/composants', '/demo/composants/c-button'].map((page) => `${prefixe}${page}`),
  );
  const entetes: [string, Record<string, string>][] = [
    ['sans en-tête', {}],
    ['avec RSC: 1', { RSC: '1' }],
  ];

  describe.each(entetes)('%s', (_, headers) => {
    test.each([...demonstrations, '/demo/composants.rsc', '/demo.rsc', '/demo/composants?_rsc=1'])(
      'répond 404 à %s en production, avant tout rendu',
      async (chemin) => {
        vi.stubEnv('FBSE_ENV', 'production');

        const reponse = await passer(chemin, headers);

        expect(reponse.status).toBe(404);
        expect(reponse.headers.get('x-middleware-rewrite')).toBeNull();
        expect(reponse.headers.get('x-middleware-next')).toBeNull();
      },
    );

    test.each(demonstrations)('laisse %s ouverte en local', async (chemin) => {
      vi.stubEnv('FBSE_ENV', 'local');

      expect((await passer(chemin, headers)).status).not.toBe(404);
    });
  });

  test('reste fermée sans FBSE_ENV', async () => {
    vi.stubEnv('FBSE_ENV', undefined);

    expect((await passer('/demo/composants')).status).toBe(404);
  });

  // Adresses que le proxy laisse telles quelles : leur premier segment, quel qu'il soit, devient [langue]
  test.each(
    ['/_proxy', '/_proxyz', '/_next', '/api', '/media', '/API', '/%61pi', '/x', '/a.b'].map(
      (prefixe) => `${prefixe}/demo/composants/c-x/a.png`,
    ),
  )('répond 404 à %s en production', async (chemin) => {
    vi.stubEnv('FBSE_ENV', 'production');

    expect((await passer(chemin)).status).toBe(404);
  });

  // Réécrites sous /fr, ces adresses n'atteignent aucune route de démonstration
  test.each(['/_proxy', '/_proxyz', '/_next', '/api', '/media'])('sert %s/demo sous le français', async (prefixe) => {
    vi.stubEnv('FBSE_ENV', 'production');

    expect(await reecriture(`${prefixe}/demo/composants`)).toBe(`${SITE}/fr${prefixe}/demo/composants`);
  });

  test.each(['/', '/demonstration', '/en/demos', '/classements/demo', '/qr/t/demo.svg'])(
    'ne ferme pas %s',
    async (chemin) => {
      vi.stubEnv('FBSE_ENV', 'production');

      expect((await passer(chemin)).status).toBe(200);
    },
  );
});

describe('matcher', () => {
  const concerne = (chemin: string) => config.matcher.some((motif) => new RegExp(`^${motif}$`).test(chemin));

  test.each(['/_next/static/a.js', '/api/v1/sante', '/media/a.jpg', '/_proxy'])('écarte %s', (chemin) => {
    expect(concerne(chemin)).toBe(false);
  });

  test.each([
    '/',
    '/contact',
    '/en/contact',
    '/fr',
    // Sans le proxy, ces préfixes atteindraient les démonstrations par [langue]
    '/_proxy/demo/composants',
    '/_proxyz/demo/composants',
    '/_next/demo',
    '/_next/demo/composants',
    '/api/demo/composants/c-x',
    '/media/demo/composants',
  ])('retient %s', (chemin) => {
    expect(concerne(chemin)).toBe(true);
  });
});

// Next transmet à la page les en-têtes de requête réécrits sous ce préfixe
const langueTransmise = async (chemin: string, headers?: Record<string, string>) =>
  (await passer(chemin, headers)).headers.get('x-middleware-request-x-fbse-langue');

describe('langue transmise à la page 404 globale', () => {
  test.each([
    ['/inconnu', 'fr'],
    ['/', 'fr'],
    ['/english', 'fr'],
    ['/inconnu.png', 'fr'],
    ['/en', 'en'],
    ['/en/inconnu', 'en'],
  ])('%s → %s', async (chemin, langue) => {
    expect(await langueTransmise(chemin)).toBe(langue);
  });

  test.each([
    ['/inconnu', 'fr'],
    ['/en/inconnu', 'en'],
  ])('écrase la valeur envoyée par le client sur %s', async (chemin, langue) => {
    expect(await langueTransmise(chemin, { 'x-fbse-langue': 'xx' })).toBe(langue);
  });

  test('garde les autres en-têtes de la requête', async () => {
    const reponse = await passer('/inconnu', { 'accept-language': 'en' });

    expect(reponse.headers.get('x-middleware-request-accept-language')).toBe('en');
  });
});

describe('fiches', () => {
  let serveur: Server;
  let adresseApi: string;
  let demandes: (string | undefined)[] = [];
  /** Statut rendu par la fausse API, par chemin ; 204 sinon. */
  let statuts: Record<string, number> = {};

  beforeAll(async () => {
    serveur = createServer((requete, reponse) => {
      demandes.push(requete.url);
      reponse.writeHead(statuts[requete.url!] ?? 204).end();
    });
    await new Promise<void>((pret) => serveur.listen(0, '127.0.0.1', pret));
    adresseApi = `http://127.0.0.1:${(serveur.address() as AddressInfo).port}`;
  });

  beforeEach(() => {
    demandes = [];
    statuts = { '/api/v1/liens/d/zzzz': 404, '/api/v1/liens/d/retire': 410 };
    vi.stubEnv('API_URL', adresseApi);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  afterAll(() => {
    serveur.closeAllConnections();
    serveur.close();
  });

  test.each([
    ['/demo/fiche/zzzz', 404, '/fr/_fiche-introuvable'],
    ['/en/demo/fiche/zzzz?a=1', 404, '/en/_fiche-introuvable?a=1'],
    ['/demo/fiche/retire?a=1', 410, '/fr/lien-supprime?a=1'],
    ['/en/demo/fiche/retire', 410, '/en/lien-supprime'],
    ['/demo/fiche/panne', 503, '/fr/indisponible'],
    ['/en/demo/fiche/panne?a=1', 503, '/en/indisponible?a=1'],
  ])('fiche %s : statut et cible', async (chemin, statut, cible) => {
    const reponse = await passer(chemin);

    expect(reponse.status).toBe(statut);
    expect(reponse.headers.get('x-middleware-rewrite')).toBe(`${SITE}${cible}`);
    expect(reponse.headers.get('x-middleware-request-x-fbse-langue')).toBe(chemin.startsWith('/en') ? 'en' : 'fr');
  });

  test.each([
    ['/demo/fiche/panne?a=1&c=1&c=2', '/demo/fiche/panne?a=1&c=1&c=2'],
    ['/en/demo/fiche/panne', '/demo/fiche/panne'],
  ])('%s transmet son adresse sans langue à la page indisponible', async (chemin, attendu) => {
    const reponse = await passer(chemin, { 'x-fbse-chemin': '/ailleurs' });

    expect(reponse.headers.get('x-middleware-request-x-fbse-chemin')).toBe(attendu);
  });

  test.each(['/classements', '/en/classements', '/demo/fiche/otk3', '/en/demo/fiche/zzzz'])(
    'efface x-fbse-chemin envoyé par le client (%s)',
    async (chemin) => {
      const reponse = await passer(chemin, { 'x-fbse-chemin': '/ailleurs' });

      expect(reponse.headers.get('x-middleware-request-x-fbse-chemin')).toBeNull();
      expect(reponse.headers.get('x-middleware-override-headers')).not.toContain('x-fbse-chemin');
    },
  );

  test('la porte des démonstrations passe avant les fiches', async () => {
    vi.stubEnv('FBSE_ENV', 'production');

    const reponse = await passer('/demo/fiche/retire');

    expect(reponse.status).toBe(404);
    expect(reponse.headers.get('x-middleware-rewrite')).toBeNull();
    expect(demandes).toEqual([]);
  });

  describe.each([
    ['', 'fr'],
    ['/en', 'en'],
  ])('%s/actualites/x', (prefixe, langue) => {
    const chemin = `${prefixe}/actualites/x`;

    test.each([
      [204, 200, prefixe === '' ? '/fr/actualites/x' : null],
      [404, 404, `/${langue}/_fiche-introuvable`],
      [410, 410, `/${langue}/lien-supprime`],
      [500, 503, `/${langue}/indisponible`],
    ])('réponse de l’API %i → statut %i', async (api, statut, cible) => {
      statuts['/api/v1/etats/actualites/x'] = api;

      const reponse = await passer(chemin);

      expect(reponse.status).toBe(statut);
      expect(reponse.headers.get('x-middleware-rewrite')).toBe(cible && `${SITE}${cible}`);
      expect(demandes).toEqual(['/api/v1/etats/actualites/x']);
    });
  });

  test.each([
    '/actualites',
    '/en/actualites',
    '/actualites/x',
    '/federation/bureau',
    '/federation/textes',
    '/selections',
    '/selections/x',
    '/partenaires',
    '/contact',
    '/en/contact',
    '/jeux',
    '/en/jeux',
    '/jeux/x',
    '/joueurs',
    '/en/joueurs',
    '/joueurs/x',
    '/teams',
    '/en/teams',
    '/teams/x',
    '/joueurs/x/tournois',
    '/en/teams/x/tournois',
    '/lieux',
    '/lieux/x',
    '/en/lieux',
    '/communautes',
    '/communautes/x',
    '/associations',
    '/associations/x',
    '/tournois',
    '/en/tournois',
    '/calendrier',
    '/tournois/x',
    '/tournois/x/participants',
  ])('API injoignable : %s répond 503', async (chemin) => {
    vi.stubEnv('API_URL', 'http://127.0.0.1:1');

    expect((await passer(chemin)).status).toBe(503);
  });

  test.each([
    ['/jeux/x', '/fr/_fiche-introuvable'],
    ['/en/jeux/x', '/en/_fiche-introuvable'],
  ])('un jeu inconnu ou jamais activé répond 404 : %s', async (chemin, cible) => {
    statuts['/api/v1/etats/jeux/x'] = 404;

    const reponse = await passer(chemin);

    expect(reponse.status).toBe(404);
    expect(reponse.headers.get('x-middleware-rewrite')).toBe(`${SITE}${cible}`);
  });

  test.each(['/federation', '/en/federation'])('%s répond 200 en panne', async (chemin) => {
    vi.stubEnv('API_URL', 'http://127.0.0.1:1');

    expect((await passer(chemin)).status).toBe(200);
  });

  test.each([
    ['/federation/bureau', '/api/v1/etats/federation/bureau'],
    ['/federation/textes', '/api/v1/etats/federation/textes'],
    ['/selections', '/api/v1/etats/selections'],
    ['/selections/x', '/api/v1/etats/selections/x'],
    ['/partenaires', '/api/v1/etats/partenaires'],
    ['/contact', '/api/v1/etats/contact'],
    ['/jeux', '/api/v1/etats/jeux'],
    ['/jeux/x', '/api/v1/etats/jeux/x'],
    ['/joueurs', '/api/v1/etats/joueurs'],
    ['/joueurs/x', '/api/v1/etats/joueurs/x'],
    ['/teams', '/api/v1/etats/teams'],
    ['/teams/x', '/api/v1/etats/teams/x'],
    ['/joueurs/x/tournois', '/api/v1/etats/joueurs/x/tournois'],
    ['/en/joueurs/x/tournois', '/api/v1/etats/joueurs/x/tournois'],
    ['/teams/x/tournois', '/api/v1/etats/teams/x/tournois'],
    ['/en/teams/x/tournois', '/api/v1/etats/teams/x/tournois'],
    ['/lieux', '/api/v1/etats/lieux'],
    ['/lieux/x', '/api/v1/etats/lieux/x'],
    ['/en/lieux', '/api/v1/etats/lieux'],
    ['/communautes', '/api/v1/etats/communautes'],
    ['/communautes/x', '/api/v1/etats/communautes/x'],
    ['/associations', '/api/v1/etats/associations'],
    ['/associations/x', '/api/v1/etats/associations/x'],
    ['/tournois', '/api/v1/etats/tournois'],
    ['/en/tournois', '/api/v1/etats/tournois'],
    ['/calendrier', '/api/v1/etats/calendrier'],
    ['/tournois/x', '/api/v1/etats/tournois/x'],
    ['/en/tournois/x', '/api/v1/etats/tournois/x'],
    ['/tournois/x/participants', '/api/v1/etats/tournois/x/participants'],
    ['/en/tournois/x/participants', '/api/v1/etats/tournois/x/participants'],
  ])('GET sur %s lit %s', async (chemin, route) => {
    statuts[route] = 410;

    const reponse = await passer(chemin);

    expect(reponse.status).toBe(410);
    expect(demandes).toEqual([route]);
  });

  test.each([
    ['/joueurs/x', '/api/v1/etats/joueurs/x', '/fr/_fiche-introuvable'],
    ['/en/joueurs/x', '/api/v1/etats/joueurs/x', '/en/_fiche-introuvable'],
    ['/teams/x', '/api/v1/etats/teams/x', '/fr/_fiche-introuvable'],
    ['/joueurs/x/tournois', '/api/v1/etats/joueurs/x/tournois', '/fr/_fiche-introuvable'],
    ['/en/joueurs/x/tournois', '/api/v1/etats/joueurs/x/tournois', '/en/_fiche-introuvable'],
    ['/teams/x/tournois', '/api/v1/etats/teams/x/tournois', '/fr/_fiche-introuvable'],
    ['/en/teams/x/tournois', '/api/v1/etats/teams/x/tournois', '/en/_fiche-introuvable'],
    ['/lieux/x', '/api/v1/etats/lieux/x', '/fr/_fiche-introuvable'],
    ['/en/communautes/x', '/api/v1/etats/communautes/x', '/en/_fiche-introuvable'],
    ['/associations/x', '/api/v1/etats/associations/x', '/fr/_fiche-introuvable'],
    ['/tournois/x/participants', '/api/v1/etats/tournois/x/participants', '/fr/_fiche-introuvable'],
    ['/en/tournois/x/participants', '/api/v1/etats/tournois/x/participants', '/en/_fiche-introuvable'],
  ])('une fiche absente répond 404 : %s', async (chemin, route, cible) => {
    statuts[route] = 404;

    const reponse = await passer(chemin);

    expect(reponse.status).toBe(404);
    expect(reponse.headers.get('x-middleware-rewrite')).toBe(`${SITE}${cible}`);
  });

  test('une panne de l’API sur le calendrier répond 503', async () => {
    statuts['/api/v1/etats/calendrier'] = 500;

    expect((await passer('/calendrier?mois=2026-10')).status).toBe(503);
  });

  test('en panne, un annuaire filtré garde ses paramètres pour « Réessayer »', async () => {
    statuts['/api/v1/etats/joueurs'] = 500;

    const reponse = await passer('/joueurs?q=a&jeu=b');

    expect(reponse.status).toBe(503);
    expect(reponse.headers.get('x-middleware-request-x-fbse-chemin')).toBe('/joueurs?q=a&jeu=b');
  });

  // L'envoi d'un formulaire, avec ou sans JavaScript, est un POST à l'adresse de la page
  describe.each([404, 410, 500])('un POST n’est pas réécrit selon l’état (%i)', (api) => {
    test.each([
      ['/contact', '/fr/contact'],
      ['/en/contact', null],
      ['/selections/x', '/fr/selections/x'],
      ['/actualites', '/fr/actualites'],
    ])('%s', async (chemin, cible) => {
      statuts = {
        '/api/v1/etats/contact': api,
        '/api/v1/etats/selections/x': api,
        '/api/v1/etats/actualites': api,
      };

      const reponse = await passer(chemin, undefined, 'POST');

      expect(reponse.status).toBe(200);
      expect(reponse.headers.get('x-middleware-rewrite')).toBe(cible && `${SITE}${cible}`);
      expect(reponse.headers.get('x-middleware-next')).toBe(cible ? null : '1');
      expect(demandes).toEqual([]);
    });
  });

  test('un POST passe quand l’API est injoignable', async () => {
    vi.stubEnv('API_URL', 'http://127.0.0.1:1');

    expect((await passer('/contact', undefined, 'POST')).status).toBe(200);
  });

  test('un POST garde ses paramètres', async () => {
    const reponse = await passer('/contact?objet=presse', undefined, 'POST');

    expect(reponse.headers.get('x-middleware-rewrite')).toBe(`${SITE}/fr/contact?objet=presse`);
  });

  test('un POST sur /demo/fiche/panne n’est pas remplacé par la page indisponible', async () => {
    const reponse = await passer('/demo/fiche/panne', undefined, 'POST');

    expect(reponse.status).toBe(200);
    expect(reponse.headers.get('x-middleware-rewrite')).toBe(`${SITE}/fr/demo/fiche/panne`);
  });

  test.each([
    ['/selections/x.png', '/fr/_fiche-introuvable'],
    ['/en/selections/%C3%A9', '/en/_fiche-introuvable'],
  ])('un identifiant refusé reste 404 en POST : %s', async (chemin, cible) => {
    const reponse = await passer(chemin, undefined, 'POST');

    expect(reponse.status).toBe(404);
    expect(reponse.headers.get('x-middleware-rewrite')).toBe(`${SITE}${cible}`);
    expect(demandes).toEqual([]);
  });

  test.each(['HEAD', 'PUT', 'DELETE'])('%s reste réécrit selon l’état', async (methode) => {
    statuts['/api/v1/etats/contact'] = 410;

    const reponse = await passer('/contact', undefined, methode);

    expect(reponse.status).toBe(410);
    expect(demandes).toEqual(['/api/v1/etats/contact']);
  });

  test('un POST n’ouvre pas les démonstrations en production', async () => {
    vi.stubEnv('FBSE_ENV', 'production');

    const reponse = await passer('/demo/fiche/retire', undefined, 'POST');

    expect(reponse.status).toBe(404);
    expect(demandes).toEqual([]);
  });

  test('un POST reçoit la langue et perd x-fbse-chemin', async () => {
    const reponse = await passer('/en/contact', { 'x-fbse-chemin': '/ailleurs' }, 'POST');

    expect(reponse.headers.get('x-middleware-request-x-fbse-langue')).toBe('en');
    expect(reponse.headers.get('x-middleware-request-x-fbse-chemin')).toBeNull();
    expect(reponse.headers.get('x-middleware-override-headers')).not.toContain('x-fbse-chemin');
  });

  test('un article présent garde ses paramètres', async () => {
    expect(await reecriture('/actualites/x?a=1')).toBe(`${SITE}/fr/actualites/x?a=1`);
    expect(demandes).toEqual(['/api/v1/etats/actualites/x']);
  });

  test('/actualites/inconnu.png absent répond 404 par la fiche', async () => {
    const reponse = await passer('/actualites/inconnu.png');

    expect(reponse.status).toBe(404);
    expect(reponse.headers.get('x-middleware-rewrite')).toBe(`${SITE}/fr/_fiche-introuvable`);
    expect(demandes).toEqual([]);
  });

  test('/fr/actualites/x redirige sans appeler l’API', async () => {
    const reponse = await passer('/fr/actualites/x');

    expect(reponse.status).toBe(308);
    expect(demandes).toEqual([]);
  });

  test.each(['/', '/federation', '/en/federation', '/classements', '/en/classements'])(
    'aucune demande pour %s',
    async (chemin) => {
      await passer(chemin);

      expect(demandes).toEqual([]);
    },
  );
});

describe('les adresses de QR à trois parties', () => {
  test.each(['/qr/k/tkc/wa', '/qr/k/tkc/wa?a=1'])('réécrit %s sous /fr', async (chemin) => {
    expect(await reecriture(chemin)).toBe(`${SITE}/fr${chemin}`);
  });

  test.each(['/en/qr/k/tkc/wa', '/qr/k/tkc/wa.svg', '/qr/k/tkc/wa.png'])('laisse passer %s', async (chemin) => {
    expect((await passer(chemin)).headers.get('x-middleware-next')).toBe('1');
  });

  test('un code « demo » ne tombe pas sous la porte des démonstrations', async () => {
    vi.stubEnv('FBSE_ENV', 'production');

    expect((await passer('/qr/k/demo/wa')).status).toBe(200);
  });
});
