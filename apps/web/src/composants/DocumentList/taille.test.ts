import { expect, test } from 'vitest';
import { formaterTaille } from './taille';

test.each([
  [0, 'fr', '1\u00a0Ko'],
  [500, 'fr', '1\u00a0Ko'],
  [412_000, 'fr', '412\u00a0Ko'],
  [999_499, 'fr', '999\u00a0Ko'],
  [999_600, 'fr', '1\u00a0Mo'],
  [1_100_000, 'fr', '1,1\u00a0Mo'],
  [1_100_000, 'en', '1.1\u00a0MB'],
  [412_000, 'en', '412\u00a0KB'],
] as const)('écrit la taille en Ko puis en Mo : %i octets en %s', (octets, langue, attendu) => {
  expect(formaterTaille(octets, langue)).toBe(attendu);
});
