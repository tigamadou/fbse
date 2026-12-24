import { expect, test } from 'vitest';
import { CADRE, CONTOURS } from './contours';

const points = (trace: string) =>
  [...trace.matchAll(/(\d+) (\d+)|(\d+),(\d+)/g)].map((p) => [Number(p[1] ?? p[3]), Number(p[2] ?? p[4])] as const);
const ordonneeMoyenne = (cle: string) => {
  const ys = points(CONTOURS.find((c) => c.cle === cle)!.trace).map(([, y]) => y);
  return ys.reduce((somme, y) => somme + y, 0) / ys.length;
};

test('douze départements, dans l’ordre', () => {
  expect(CONTOURS.map(({ cle }) => cle)).toEqual(
    'alibori atacora atlantique borgou collines couffo donga littoral mono oueme plateau zou'.split(' '),
  );
  expect(CONTOURS.map(({ nom }) => nom)).toEqual(
    'Alibori Atacora Atlantique Borgou Collines Couffo Donga Littoral Mono Ouémé Plateau Zou'.split(' '),
  );
});

test('chaque tracé est fermé et dans le cadre', () => {
  expect(CADRE.hauteur).toBe(1000);
  for (const { cle, trace } of CONTOURS) {
    expect(trace, cle).toMatch(/^(M[\d ,]+(L[\d ,]+)*Z)+$/);
    for (const anneau of trace.split('Z').filter(Boolean)) {
      expect(points(anneau).length, cle).toBeGreaterThanOrEqual(3);
    }
    for (const [x, y] of points(trace)) {
      expect(x, cle).toBeLessThanOrEqual(CADRE.largeur);
      expect(y, cle).toBeLessThanOrEqual(CADRE.hauteur);
    }
  }
});

test('le nord est en haut', () => {
  expect(ordonneeMoyenne('alibori')).toBeLessThan(ordonneeMoyenne('littoral'));
});

test('reste léger', () => {
  expect(CONTOURS.reduce((total, { trace }) => total + trace.length, 0)).toBeLessThanOrEqual(8192);
});
