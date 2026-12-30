import { expect, test } from 'vitest';
import type { AnnuaireTeams } from '@/api/annuaires';
import { criteresAppliques, lireCriteres, lireVue, parametresDe } from './criteres';

test.each([
  ['q', 'ctn', 'ctn'],
  ['q', '  ctn\u0000  ', 'ctn'],
  ['q', '🎮'.repeat(101), '🎮'.repeat(100)],
  ['jeu', 'tekken-8', 'tekken-8'],
  ['ville', 'Abomey-Calavi', 'Abomey-Calavi'],
  ['ville', ' Sèmè Kpodji ', ' Sèmè Kpodji '],
  ['ville', 'é'.repeat(60), 'é'.repeat(60)],
  ['departement', 'atlantique', 'atlantique'],
  ['club', 'affilie', 'affilie'],
  ['club', 'non-affilie', 'non-affilie'],
  ['tri', 'anciennete', 'anciennete'],
  ['tri', 'tournois', 'tournois'],
  ['sens', 'desc', 'desc'],
  ['page', '3', 3],
])('garde %s=%s', (nom, valeur, attendu) => {
  expect(lireCriteres({ [nom]: valeur })).toEqual({ [nom]: attendu });
});

test.each([
  ['q', ''],
  ['jeu', '..'],
  ['ville', ''],
  ['ville', 'é'.repeat(61)],
  ['departement', 'a b'],
  ['club', 'oui'],
  ['club', ''],
  ['tri', 'nom'],
  ['tri', 'y'],
  ['sens', 'asc'],
  ['page', '1'],
  ['page', '99999999999999999999'],
])('écarte %s=« %s »', (nom, valeur) => {
  expect(lireCriteres({ [nom]: valeur })).toEqual({});
});

test('d’un paramètre répété, seule la première valeur compte', () => {
  expect(lireCriteres({ ville: ['Cotonou', 'Parakou'] })).toEqual({ ville: 'Cotonou' });
});

test.each([
  [{}, 'cartes'],
  [{ vue: 'tableau' }, 'tableau'],
  [{ vue: 'cartes' }, 'cartes'],
  [{ vue: 'z' }, 'cartes'],
])('la vue de %j est %s', (parametres, vue) => {
  expect(lireVue(parametres)).toBe(vue);
});

const ANNUAIRE: AnnuaireTeams = {
  base: 14,
  total: 14,
  page: 2,
  par_page: 12,
  teams: [],
  filtres: {
    jeux: [{ slug: 'tekken-8', nom: 'Tekken 8', code: 'TK8' }],
    villes: ['Abomey Calavi'],
    departements: [{ cle: 'atlantique', nom: 'Atlantique' }],
  },
};

test('garde les choix que l’API propose, et le numéro de page qu’elle rend', () => {
  const criteres = {
    q: 'ctn',
    jeu: 'tekken-8',
    ville: 'Abomey Calavi',
    departement: 'atlantique',
    club: 'affilie' as const,
    tri: 'anciennete' as const,
    sens: 'desc' as const,
    page: 9,
  };

  expect(criteresAppliques(criteres, ANNUAIRE)).toEqual({ ...criteres, page: 2 });
});

test('écarte les choix absents des filtres, et la première page', () => {
  const criteres = { jeu: 'inconnu', ville: 'inconnue', departement: 'inconnu', page: 3 };

  expect(criteresAppliques(criteres, { ...ANNUAIRE, page: 1 })).toEqual({});
});

test('écrit les paramètres dans l’ordre de l’adresse, sans valeur vide', () => {
  const criteres = {
    page: 2,
    sens: 'desc' as const,
    tri: 'anciennete' as const,
    club: 'affilie' as const,
    departement: 'atlantique',
    ville: 'Abomey Calavi',
    jeu: 'tekken-8',
    q: 'ctn',
  };

  expect(Object.entries(parametresDe(criteres, 'tableau'))).toEqual([
    ['q', 'ctn'],
    ['jeu', 'tekken-8'],
    ['ville', 'Abomey Calavi'],
    ['departement', 'atlantique'],
    ['club', 'affilie'],
    ['tri', 'anciennete'],
    ['sens', 'desc'],
    ['vue', 'tableau'],
    ['page', '2'],
  ]);
  expect(parametresDe({ q: undefined }, 'cartes')).toEqual({});
});
