import { describe, expect, test } from 'vitest';
import { decalage, saute } from './geometrie';

const places = (courant: number, nombre: number) =>
  Array.from({ length: nombre }, (_, i) => decalage(i, courant, nombre));
const sauts = (precedent: number, courant: number, nombre: number) =>
  Array.from({ length: nombre }, (_, i) => i).filter((i) => saute(i, precedent, courant, nombre));

describe('géométrie', () => {
  test('les places sont au plus court, à droite à égalité', () => {
    expect(places(0, 6)).toEqual([0, 1, 2, 3, -2, -1]);
    expect(places(0, 3)).toEqual([0, 1, -1]);
    expect(places(5, 6)).toEqual([1, 2, 3, -2, -1, 0]);
  });

  test('seul saute l’élément qui passe d’un bord à l’autre', () => {
    expect(sauts(0, 1, 6)).toEqual([4]);
    expect(sauts(1, 0, 6)).toEqual([4]);
    expect(sauts(0, 2, 6)).toEqual([4, 5]);
    expect(sauts(2, 2, 6)).toEqual([]);
  });
});
