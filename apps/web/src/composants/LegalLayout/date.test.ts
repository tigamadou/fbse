import { expect, test } from 'vitest';
import { formaterJour } from './date';

test.each([
  ['2026-12-24', 'fr', '24 décembre 2026'],
  ['2026-06-01', 'fr', '1er juin 2026'],
  ['2026-12-24', 'en', '24 December 2026'],
  ['2026-06-01', 'en', '1 June 2026'],
  ['2026-01-01', 'fr', '1er janvier 2026'],
  ['2026-01-01', 'en', '1 January 2026'],
] as const)('écrit le jour %s (%s)', (jour, langue, attendu) => {
  expect(formaterJour(jour, langue)).toBe(attendu);
});
