import { expect, test } from 'vitest';
import { lirePage, pagesAffichees } from './pages';

test.each([
  [1, 1, '1'],
  [1, 2, '1 2'],
  [1, 963, '1 2 3 … 963'],
  [4, 963, '1 2 3 4 5 … 963'],
  [5, 963, '1 … 4 5 6 … 963'],
  [962, 963, '1 … 961 962 963'],
  [963, 963, '1 … 961 962 963'],
  [1, 5, '1 2 3 4 5'],
  [4, 7, '1 2 3 4 5 6 7'],
])('pagesAffichees(%i, %i) donne « %s »', (courante, total, attendu) => {
  const pages = pagesAffichees(courante, total).map((p) => (p === 'ellipse' ? '…' : p));

  expect(pages.join(' ')).toBe(attendu);
});

test.each([undefined, '0', '-2', 'abc', '1.5', ''])('lirePage : « %s » donne 1', (page) => {
  expect(lirePage({ page }, 963)).toBe(1);
});

test('lirePage : au-delà donne la dernière ; répété prend le premier', () => {
  expect(lirePage({ page: '9999' }, 963)).toBe(963);
  expect(lirePage({ page: ['4', '8'] }, 963)).toBe(4);
  expect(lirePage({ page: '2' }, 0)).toBe(1);
});
