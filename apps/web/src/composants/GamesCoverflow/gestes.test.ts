import { describe, expect, test } from 'vitest';
import { balayage, inclinaison } from './gestes';

describe('balayage', () => {
  test.each([
    [-40, 0, 1],
    [40, 0, -1],
    [-39, 0, 0],
    [39, 0, 0],
    [-60, 59, 1],
    [-60, 60, 0],
    [50, -80, 0],
  ])('dx %i, dy %i : %i', (dx, dy, attendu) => {
    expect(balayage(dx, dy)).toBe(attendu);
  });
});

describe('inclinaison', () => {
  test.each([
    [0, 0, '4deg', '-5deg', '0%', '0%'],
    [1, 1, '-4deg', '5deg', '100%', '100%'],
    [0.5, 0.5, '0deg', '0deg', '50%', '50%'],
  ])('en (%f, %f)', (x, y, rx, ry, gx, gy) => {
    expect(inclinaison(x, y)).toEqual({ '--rx': rx, '--ry': ry, '--gx': gx, '--gy': gy });
  });
});
