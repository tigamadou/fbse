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

  test.each(['/', '/demonstration', '/en/demos', '/contact/demo'])('ne ferme pas %s', (chemin) => {
    vi.stubEnv('FBSE_ENV', 'production');

    expect(passer(chemin).status).toBe(200);
  });
});

describe('matcher', () => {
  const concerne = (chemin: string) => config.matcher.some((motif) => new RegExp(`^${motif}$`).test(chemin));

  test.each(['/_next/static/a.js', '/api/v1/sante', '/media/a.jpg', '/_proxy'])('écarte %s', (chemin) => {
    expect(concerne(chemin)).toBe(false);
  });

  test.each(['/', '/contact', '/en/contact', '/fr'])('retient %s', (chemin) => {
    expect(concerne(chemin)).toBe(true);
  });
});
