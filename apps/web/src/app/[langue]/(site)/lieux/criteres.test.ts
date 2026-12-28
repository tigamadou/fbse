import { describe, expect, test } from 'vitest';
import type { AnnuaireLieux, CriteresLieux } from '@/api/lieux';
import { criteresAppliques, lireCriteres, parametresDe } from './criteres';

const VIDE: CriteresLieux = {
  q: undefined,
  departement: undefined,
  ville: undefined,
  capacite: undefined,
  equipement: undefined,
  tri: undefined,
  page: undefined,
};

test('sans paramètre, aucun critère', () => {
  expect(lireCriteres({})).toEqual(VIDE);
});

test.each([
  ['q', 'cyber', 'cyber'],
  ['q', '  cy\u0000ber  ', 'cyber'],
  ['q', 'a'.repeat(101), 'a'.repeat(100)],
  ['q', '🎮'.repeat(101), '🎮'.repeat(100)],
  ['q', `${'a'.repeat(99)} b`, 'a'.repeat(99)],
  ['departement', 'littoral', 'littoral'],
  ['equipement', 'ecrans-144', 'ecrans-144'],
  ['ville', 'Sèmè Kpodji', 'Sèmè Kpodji'],
  ['ville', ' Cotonou ', ' Cotonou '],
  ['ville', 'é'.repeat(60), 'é'.repeat(60)],
  ['capacite', '50', 50],
  ['capacite', '100', 100],
  ['capacite', '300', 300],
  ['capacite', '1000', 1000],
  ['tri', 'nom', 'nom'],
  ['page', '2', 2],
  ['page', '999', 999],
] as const)('« %s=%s » est gardé', (nom, valeur, attendu) => {
  expect(lireCriteres({ [nom]: valeur })).toEqual({ ...VIDE, [nom]: attendu });
});

test.each([
  ['q', ''],
  ['q', '   '],
  ['q', '\u0000'],
  ['departement', '..'],
  ['departement', 'a b'],
  ['departement', 'a'.repeat(201)],
  ['equipement', ''],
  ['equipement', '<script>'],
  ['ville', ''],
  ['ville', 'a'.repeat(61)],
  ['capacite', '60'],
  ['capacite', '050'],
  ['capacite', '-1'],
  ['capacite', ''],
  ['tri', 'tournois'],
  ['tri', ''],
  ['page', '0'],
  ['page', '1'],
  ['page', '-2'],
  ['page', '1e3'],
  ['page', 'abc'],
  ['page', '99999999999999999999'],
  ['sens', 'desc'],
])('« %s=%s » est écarté', (nom, valeur) => {
  expect(lireCriteres({ [nom]: valeur })).toEqual(VIDE);
});

test('un paramètre répété : sa première valeur', () => {
  expect(lireCriteres({ q: ['un', 'deux'], capacite: ['60', '100'], ville: ['', 'Cotonou'] })).toEqual({
    ...VIDE,
    q: 'un',
  });
});

const ANNUAIRE: AnnuaireLieux = {
  base: 13,
  total: 13,
  page: 1,
  par_page: 12,
  departements: 2,
  lieux: [],
  filtres: {
    departements: [{ cle: 'littoral', nom: 'Littoral' }],
    villes: ['Cotonou'],
    equipements: ['pc'],
  },
};
const TOUS: CriteresLieux = {
  q: 'cy',
  departement: 'littoral',
  ville: 'Cotonou',
  capacite: 100,
  equipement: 'pc',
  tri: 'nom',
  page: 2,
};

describe('ce que l’API a appliqué', () => {
  test('les valeurs connues restent, la page est celle servie', () => {
    expect(criteresAppliques(TOUS, { ...ANNUAIRE, page: 2 })).toEqual(TOUS);
  });

  test('une valeur inconnue disparaît ; la recherche, la capacité et le tri restent', () => {
    const inconnus = { ...TOUS, departement: 'inconnu', ville: 'cotonou', equipement: 'zz', page: undefined };

    expect(criteresAppliques(inconnus, ANNUAIRE)).toEqual({
      ...VIDE,
      q: 'cy',
      capacite: 100,
      tri: 'nom',
    });
  });

  test('des listes vides ne laissent passer aucun choix', () => {
    const vide = { ...ANNUAIRE, filtres: { departements: [], villes: [], equipements: [] } };

    expect(criteresAppliques(TOUS, vide)).toEqual({ ...VIDE, q: 'cy', capacite: 100, tri: 'nom' });
  });

  test('une page hors bornes devient la dernière ; la première ne s’écrit pas', () => {
    expect(criteresAppliques({ ...VIDE, page: 999 }, { ...ANNUAIRE, page: 2 }).page).toBe(2);
    expect(criteresAppliques({ ...VIDE, page: 2 }, ANNUAIRE).page).toBeUndefined();
  });
});

test('les paramètres s’écrivent dans leur ordre, sans clé vide', () => {
  expect(Object.entries(parametresDe(TOUS))).toEqual([
    ['q', 'cy'],
    ['departement', 'littoral'],
    ['ville', 'Cotonou'],
    ['capacite', '100'],
    ['equipement', 'pc'],
    ['tri', 'nom'],
    ['page', '2'],
  ]);
  expect(parametresDe(VIDE)).toEqual({});
});
