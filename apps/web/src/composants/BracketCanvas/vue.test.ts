import { expect, test } from 'vitest';
import { disposer } from './disposition';
import { doubleElimination } from './fabrique';
import { ajuster, deplacer, limites, montrer, zoomer } from './vue';

const cadre = { largeur: 1024, hauteur: 700 };
const contenu = { largeur: 2000, hauteur: 1000 };

test('128 joueurs tient dans « Ajuster » à 1024 × 700', () => {
  const grand = disposer(doubleElimination(128).matchs);
  const vue = ajuster(grand, cadre);

  expect(grand.largeur * vue.z).toBeLessThanOrEqual(cadre.largeur + 0.001);
  expect(grand.hauteur * vue.z).toBeLessThanOrEqual(cadre.hauteur + 0.001);
  expect(limites(grand, cadre)).toEqual({ min: vue.z, max: 1.6 });
});

test('« Ajuster » centre, sans agrandir au-delà de la taille réelle', () => {
  expect(ajuster({ largeur: 200, hauteur: 100 }, cadre)).toEqual({ x: 412, y: 300, z: 1 });
  expect(limites({ largeur: 200, hauteur: 100 }, cadre)).toEqual({ min: 0.4, max: 1.6 });
});

test('« Ajuster » laisse une marge autour du tableau', () => {
  const vue = ajuster(contenu, cadre);

  expect(vue.z).toBeCloseTo(0.496);
  expect(vue.x).toBeCloseTo(16);
});

test('un cadre ou un tableau sans taille laisse la vue telle quelle', () => {
  expect(ajuster(contenu, { largeur: 0, hauteur: 0 })).toEqual({ x: 0, y: 0, z: 1 });
  expect(ajuster({ largeur: 0, hauteur: 0 }, cadre)).toEqual({ x: 0, y: 0, z: 1 });
});

test('zoomer garde le point visé immobile', () => {
  const vue = { x: -100, y: 40, z: 1 };
  const point = { x: 300, y: 200 };
  const apres = zoomer(vue, 1.25, point, { min: 0.4, max: 1.6 });

  expect((point.x - apres.x) / apres.z).toBeCloseTo((point.x - vue.x) / vue.z);
  expect((point.y - apres.y) / apres.z).toBeCloseTo((point.y - vue.y) / vue.z);
});

test('bornes de zoom : la même vue en butée', () => {
  const bornes = { min: 0.4, max: 1.6 };
  const point = { x: 0, y: 0 };

  expect(zoomer({ x: 0, y: 0, z: 1 }, 10, point, bornes).z).toBe(1.6);
  expect(zoomer({ x: 0, y: 0, z: 1 }, 0.01, point, bornes).z).toBe(0.4);
  const butee = { x: 5, y: 5, z: 1.6 };
  expect(zoomer(butee, 2, point, bornes)).toBe(butee);
});

test('déplacer ne perd pas le tableau', () => {
  const vue = { x: 0, y: 0, z: 0.5 };

  expect(deplacer(vue, 10, -20, contenu, cadre)).toEqual({ x: 10, y: -20, z: 0.5 });
  expect(deplacer(vue, 9999, 9999, contenu, cadre)).toEqual({ x: 1024 - 96, y: 700 - 96, z: 0.5 });
  expect(deplacer(vue, -9999, -9999, contenu, cadre)).toEqual({ x: 96 - 1000, y: 96 - 500, z: 0.5 });
});

test('montrer ne bouge pas si déjà visible', () => {
  const vue = { x: 0, y: 0, z: 1 };

  expect(montrer(vue, { x: 100, y: 100, largeur: 196, hauteur: 80 }, cadre)).toBe(vue);
});

test.each([
  [
    { x: 2000, y: 100 },
    { x: 1024 - 16 - 2196, y: 0 },
  ],
  [
    { x: 100, y: 900 },
    { x: 0, y: 700 - 16 - 980 },
  ],
  [
    { x: -300, y: -300 },
    { x: 316, y: 316 },
  ],
])('montrer amène %o dans le cadre', (position, attendu) => {
  expect(montrer({ x: 0, y: 0, z: 1 }, { ...position, largeur: 196, hauteur: 80 }, cadre)).toEqual({
    ...attendu,
    z: 1,
  });
});

test('plus grand que le cadre : le début est montré', () => {
  const rectangle = { x: 500, y: 500, largeur: 2000, hauteur: 2000 };

  expect(montrer({ x: 0, y: 0, z: 1 }, rectangle, cadre)).toEqual({ x: -484, y: -484, z: 1 });
});

test('« Ajuster » laisse la même marge en haut et en bas d’un tableau tout en hauteur', () => {
  const vue = ajuster({ largeur: 1000, hauteur: 2000 }, cadre);

  expect(vue.z).toBeCloseTo(0.334);
  expect(vue.y).toBeCloseTo(16);
});
