import { expect, test } from 'vitest';
import { initiales } from './initiales';

test.each([
  ['Cotonou Titans', 'CT'],
  ['Kpakpato', 'KP'],
  ['Dossou_FC', 'DF'],
  ['Porto-Novo Vaillants', 'PN'],
  ['ɔlá', 'ƆL'],
  ['  ', ''],
  ['', ''],
])('tire de « %s » les initiales « %s »', (nom, attendu) => {
  expect(initiales(nom)).toBe(attendu);
});
