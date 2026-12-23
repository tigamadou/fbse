import { NextRequest } from 'next/server';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { config, proxy } from './proxy';

const SITE = 'http://localhost:3400';
const passer = (chemin: string, headers?: Record<string, string>) =>
  proxy(new NextRequest(`${SITE}${chemin}`, { headers }));
const reecriture = (chemin: string) => passer(chemin).headers.get('x-middleware-rewrite');

test.each([
  ['/contact?a=1', '/fr/contact?a=1'],
  ['/', '/fr'],
  ['/?a=1', '/fr?a=1'],
  ['/english', '/fr/english'],
  ['/d/otk3', '/fr/d/otk3'],
])('réécrit %s vers %s', (chemin, cible) => {
  expect(reecriture(chemin)).toBe(`${SITE}${cible}`);
});

test.each([
  ['/fr/contact?a=1&b=2', '/contact?a=1&b=2'],
  ['/fr', '/'],
  ['/fr?a=1', '/?a=1'],
  // Jamais de « //hôte », que le navigateur lirait comme un autre site
  ['/fr//exemple.org', '/exemple.org'],
])('redirige %s vers %s en 308', (chemin, cible) => {
  const reponse = passer(chemin);

  expect(reponse.status).toBe(308);
  expect(reponse.headers.get('location')).toBe(`${SITE}${cible}`);
});

test.each(['/en', '/en/contact', '/en?a=1', '/qr/t/otk3.svg', '/icon.png', '/fonts/Geist-Bold.woff2', '/inconnu.PNG'])(
  'laisse passer %s',
  (chemin) => {
    const reponse = passer(chemin);

    expect(reponse.headers.get('x-middleware-next')).toBe('1');
    expect(reponse.headers.get('location')).toBeNull();
  },
);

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
      (chemin) => {
        vi.stubEnv('FBSE_ENV', 'production');

        const reponse = passer(chemin, headers);

        expect(reponse.status).toBe(404);
        expect(reponse.headers.get('x-middleware-rewrite')).toBeNull();
        expect(reponse.headers.get('x-middleware-next')).toBeNull();
      },
    );

    test.each(demonstrations)('laisse %s ouverte en local', (chemin) => {
      vi.stubEnv('FBSE_ENV', 'local');

      expect(passer(chemin, headers).status).not.toBe(404);
    });
  });

  test('reste fermée sans FBSE_ENV', () => {
    vi.stubEnv('FBSE_ENV', undefined);

    expect(passer('/demo/composants').status).toBe(404);
  });

  // Adresses que le proxy laisse telles quelles : leur premier segment, quel qu'il soit, devient [langue]
  test.each(
    ['/_proxy', '/_proxyz', '/_next', '/api', '/media', '/API', '/%61pi', '/x', '/a.b'].map(
      (prefixe) => `${prefixe}/demo/composants/c-x/a.png`,
    ),
  )('répond 404 à %s en production', (chemin) => {
    vi.stubEnv('FBSE_ENV', 'production');

    expect(passer(chemin).status).toBe(404);
  });

  // Réécrites sous /fr, ces adresses n'atteignent aucune route de démonstration
  test.each(['/_proxy', '/_proxyz', '/_next', '/api', '/media'])('sert %s/demo sous le français', (prefixe) => {
    vi.stubEnv('FBSE_ENV', 'production');

    expect(reecriture(`${prefixe}/demo/composants`)).toBe(`${SITE}/fr${prefixe}/demo/composants`);
  });

  test.each(['/', '/demonstration', '/en/demos', '/contact/demo', '/qr/t/demo.svg'])('ne ferme pas %s', (chemin) => {
    vi.stubEnv('FBSE_ENV', 'production');

    expect(passer(chemin).status).toBe(200);
  });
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
const langueTransmise = (chemin: string, headers?: Record<string, string>) =>
  passer(chemin, headers).headers.get('x-middleware-request-x-fbse-langue');

describe('langue transmise à la page 404 globale', () => {
  test.each([
    ['/inconnu', 'fr'],
    ['/', 'fr'],
    ['/english', 'fr'],
    ['/inconnu.png', 'fr'],
    ['/en', 'en'],
    ['/en/inconnu', 'en'],
  ])('%s → %s', (chemin, langue) => {
    expect(langueTransmise(chemin)).toBe(langue);
  });

  test.each([
    ['/inconnu', 'fr'],
    ['/en/inconnu', 'en'],
  ])('écrase la valeur envoyée par le client sur %s', (chemin, langue) => {
    expect(langueTransmise(chemin, { 'x-fbse-langue': 'xx' })).toBe(langue);
  });

  test('garde les autres en-têtes de la requête', () => {
    const reponse = passer('/inconnu', { 'accept-language': 'en' });

    expect(reponse.headers.get('x-middleware-request-accept-language')).toBe('en');
  });
});
