import { describe, expect, test } from 'vitest';
import type { Langue } from '@/i18n/langues';
import { adresseDeLien } from './lien';

test.each<[string, Langue, string]>([
  ['/contact', 'fr', '/contact'],
  ['/contact', 'en', '/en/contact'],
  ['/actualites?categorie=competition#haut', 'en', '/en/actualites?categorie=competition#haut'],
  ['/', 'en', '/en'],
  ['/en/contact', 'fr', '/contact'],
  ['/fr/contact', 'en', '/en/contact'],
])('localise un lien interne : %s en %s', (lien, langue, href) => {
  expect(adresseDeLien(lien, langue)).toEqual({ href, externe: false });
});

test.each(['/qr/a/sel-tk.png', '/a/sel-tk', '/A/sel-tk', '/qr/a/sel-tk.svg?taille=2#x'])(
  'laisse tels quels les fichiers et les liens courts : %s',
  (lien) => {
    expect(adresseDeLien(lien, 'en')).toEqual({ href: lien, externe: false });
  },
);

test.each(['https://example.com/x?a=1', 'http://example.com', 'HTTPS://EXAMPLE.COM', 'mailto:contact@example.com'])(
  'accepte une adresse externe : %s',
  (lien) => {
    expect(adresseDeLien(lien, 'en')).toEqual({ href: lien, externe: true });
  },
);

describe('refuse', () => {
  test.each([
    'javascript:alert(1)',
    'JavaScript:alert(1)',
    ' javascript:alert(1)',
    'https://example.com ',
    'data:text/html,x',
    'vbscript:x',
    'file:///etc/hosts',
    'ftp://example.com',
    'tel:+22900000000',
    '//example.com',
    '/\\example.com',
    '/\t/example.com',
    '/chemin\u007f',
    '/a\\b',
    '/fr//example.com',
    '/en//example.com',
    'http:example.com',
    'https://',
    'mailto:',
    'contact',
    '#ancre',
    '',
  ])('%j', (lien) => {
    expect(adresseDeLien(lien, 'fr')).toBeNull();
  });
});

// Ces chemins sont acceptés : une fois résolus par le navigateur, ils ne doivent pas quitter le site
test.each(
  ['/.//hote.example', '/..//hote.example', '/%2F%2Fhote.example', '/%5Chote.example'].flatMap((chemin) =>
    ['', '/fr', '/en'].flatMap((prefixe) =>
      (['fr', 'en'] as const).map((langue) => [prefixe + chemin, langue] as const),
    ),
  ),
)('reste sur le site : %s en %s', (lien, langue) => {
  const { href } = adresseDeLien(lien, langue)!;

  expect(new URL(href, 'https://site.example/').origin).toBe('https://site.example');
});
