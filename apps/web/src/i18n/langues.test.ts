import { describe, expect, test } from 'vitest';
import { LANGUE_DEFAUT, LANGUES, decomposer, estLangue, localiser } from './langues';

test('le français et l’anglais, le français par défaut', () => {
  expect(LANGUES).toEqual(['fr', 'en']);
  expect(LANGUE_DEFAUT).toBe('fr');
});

test.each(['fr', 'en'])('%s est une langue', (valeur) => {
  expect(estLangue(valeur)).toBe(true);
});

test.each(['de', 'FR', ''])('« %s » n’est pas une langue', (valeur) => {
  expect(estLangue(valeur)).toBe(false);
});

test.each([
  ['fr', '/contact', '/contact'],
  ['fr', '/', '/'],
  ['en', '/', '/en'],
  ['en', '/?a=1', '/en?a=1'],
  ['en', '/#x', '/en#x'],
  ['en', '/contact', '/en/contact'],
  ['en', '/contact?a=1', '/en/contact?a=1'],
  ['en', '/contact?a=1#x', '/en/contact?a=1#x'],
] as const)('localiser(%s, %s) → %s', (langue, chemin, attendu) => {
  expect(localiser(langue, chemin)).toBe(attendu);
});

describe('decomposer', () => {
  test.each([
    ['/contact', 'fr', '/contact'],
    ['/fr/contact', 'fr', '/contact'],
    ['/', 'fr', '/'],
    ['/fr', 'fr', '/'],
    ['/en', 'en', '/'],
    ['/en/contact?a=1', 'en', '/contact?a=1'],
    ['/english', 'fr', '/english'],
    ['/fr?a=1', 'fr', '/?a=1'],
    ['/en#x', 'en', '/#x'],
  ])('%s → %s, %s', (entree, langue, chemin) => {
    expect(decomposer(entree)).toEqual({ langue, chemin });
  });
});
