import { expect, test } from 'vitest';
import { CADRE, CONTOURS } from './contours';

const points = (trace: string) =>
  [...trace.matchAll(/(\d+) (\d+)|(\d+),(\d+)/g)].map((p) => [Number(p[1] ?? p[3]), Number(p[2] ?? p[4])] as const);
// Centre de l'emprise de chaque tracé ; le repère a l'ouest à x = 0 et le nord à y = 0
const centres = CONTOURS.map(({ cle, trace }) => {
  const sommets = points(trace);
  const milieu = (valeurs: number[]) => (Math.min(...valeurs) + Math.max(...valeurs)) / 2;
  return { cle, x: milieu(sommets.map(([x]) => x)), y: milieu(sommets.map(([, y]) => y)) };
});
const ranges = (axe: 'x' | 'y') => [...centres].sort((a, b) => a[axe] - b[axe]).map(({ cle }) => cle);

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

// Échanger deux tracés change leur rang : la carte montrerait le mauvais département
test('chaque contour est à la place du département nommé, du nord au sud', () => {
  expect(ranges('y')).toEqual(
    'alibori atacora borgou donga collines zou couffo plateau oueme atlantique mono littoral'.split(' '),
  );
});

test('chaque contour est à la place du département nommé, d’ouest en est', () => {
  expect(ranges('x')).toEqual(
    'atacora donga mono couffo zou collines atlantique littoral oueme plateau borgou alibori'.split(' '),
  );
});

test('reste léger', () => {
  expect(CONTOURS.reduce((total, { trace }) => total + trace.length, 0)).toBeLessThanOrEqual(8192);
});
