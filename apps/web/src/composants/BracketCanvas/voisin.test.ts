import { expect, test } from 'vitest';
import { disposer, type Noeud } from './disposition';
import { doubleElimination, eliminationSimple } from './fabrique';
import { type Touche, voisin } from './voisin';

const TOUCHES: Touche[] = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End'];

const atteints = (noeuds: Noeud[]) => {
  const vus = new Set([noeuds.find((n) => !n.exempt)!.numero]);
  for (const numero of vus) TOUCHES.forEach((touche) => vus.add(voisin(noeuds, numero, touche)));
  return [...vus].sort((a, b) => a - b);
};

test.each([
  ['double à 13', doubleElimination(13)],
  ['double à 128', doubleElimination(128)],
  ['simple avec petite finale', eliminationSimple(8, true)],
])('%s : chaque match non exempté est atteignable depuis le premier', (_, { matchs }) => {
  const { noeuds } = disposer(matchs);

  expect(atteints(noeuds)).toEqual(noeuds.filter((n) => !n.exempt).map((n) => n.numero));
});

const colonne = (x: number, ...ys: [number, number, boolean?][]): Noeud[] =>
  ys.map(([numero, y, exempt = false]) => ({ numero, x, y, exempt }));
const NOEUDS = [
  ...colonne(0, [1, 0], [2, 100, true], [3, 200]),
  ...colonne(248, [4, 0, true]),
  ...colonne(496, [5, 40], [6, 180]),
];

test.each([
  [1, 'ArrowDown', 3],
  [3, 'ArrowUp', 1],
  [3, 'ArrowRight', 6],
  [5, 'ArrowLeft', 1],
  [1, 'End', 3],
  [3, 'Home', 1],
] as const)('depuis M%i, %s mène à M%i, exemptés sautés', (depuis, touche, vers) => {
  expect(voisin(NOEUDS, depuis, touche)).toBe(vers);
});

test.each([
  [1, 'ArrowUp'],
  [3, 'ArrowDown'],
  [1, 'ArrowLeft'],
  [6, 'ArrowRight'],
  [99, 'ArrowDown'],
] as const)('en bord, on reste sur place : M%i, %s', (numero, touche) => {
  expect(voisin(NOEUDS, numero, touche)).toBe(numero);
});
