import { NextRequest } from 'next/server';
import { describe, expect, test } from 'vitest';
import { config, proxy } from './proxy';

const SITE = 'http://localhost:3400';
const passer = (chemin: string) => proxy(new NextRequest(`${SITE}${chemin}`));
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

describe('matcher', () => {
  const concerne = (chemin: string) => config.matcher.some((motif) => new RegExp(`^${motif}$`).test(chemin));

  test.each(['/_next/static/a.js', '/api/v1/sante', '/media/a.jpg', '/_proxy'])('écarte %s', (chemin) => {
    expect(concerne(chemin)).toBe(false);
  });

  test.each(['/', '/contact', '/en/contact', '/fr'])('retient %s', (chemin) => {
    expect(concerne(chemin)).toBe(true);
  });
});
