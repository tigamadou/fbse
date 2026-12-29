import { expect, test } from 'vitest';
import type { AnnuaireJoueurs } from '@/api/annuaires';
import { criteresAppliques, lireCriteres, lireVue, parametresDe } from './criteres';

test.each([
  ['q', 'Sèna', 'Sèna'],
  ['q', '  se na  ', 'se na'],
  ['q', 'a\u0000b', 'ab'],
  ['q', 'é'.repeat(101), 'é'.repeat(100)],
  ['q', '🎮'.repeat(101), '🎮'.repeat(100)],
  ['jeu', 'tekken-8', 'tekken-8'],
  ['jeu', 'a'.repeat(200), 'a'.repeat(200)],
  ['departement', 'littoral', 'littoral'],
  ['team', 'cotonou_titans', 'cotonou_titans'],
  ['lettre', 'A', 'A'],
  ['lettre', '#', '#'],
  ['tri', 'tournois', 'tournois'],
  ['sens', 'desc', 'desc'],
  ['page', '2', 2],
  ['page', '999', 999],
])('garde %s=%s', (nom, valeur, attendu) => {
  expect(lireCriteres({ [nom]: valeur })).toEqual({ [nom]: attendu });
});

test.each([
  ['q', ''],
  ['q', '   '],
  ['q', '\u0000'],
  ['jeu', ''],
  ['jeu', '..'],
  ['jeu', 'a/b'],
  ['jeu', 'a'.repeat(201)],
  ['departement', 'é'],
  ['team', 'a b'],
  ['lettre', 'a'],
  ['lettre', 'AB'],
  ['lettre', ''],
  ['tri', 'pseudo'],
  ['tri', 'x'],
  ['sens', 'asc'],
  ['sens', 'x'],
  ['page', '0'],
  ['page', '1'],
  ['page', '1e3'],
  ['page', 'abc'],
  ['page', '-2'],
  ['page', '99999999999999999999'],
])('écarte %s=« %s »', (nom, valeur) => {
  expect(lireCriteres({ [nom]: valeur })).toEqual({});
});

test('d’un paramètre répété, seule la première valeur compte', () => {
  expect(lireCriteres({ jeu: ['tekken-8', 'autre'], lettre: ['zz', 'A'] })).toEqual({ jeu: 'tekken-8' });
});

test.each([
  [{}, 'tableau'],
  [{ vue: 'cartes' }, 'cartes'],
  [{ vue: 'tableau' }, 'tableau'],
  [{ vue: 'z' }, 'tableau'],
  [{ vue: ['cartes', 'tableau'] }, 'cartes'],
])('la vue de %j est %s', (parametres, vue) => {
  expect(lireVue(parametres)).toBe(vue);
});

const ANNUAIRE: AnnuaireJoueurs = {
  base: 30,
  total: 30,
  page: 2,
  par_page: 20,
  joueurs: [],
  lettres: [],
  filtres: {
    jeux: [{ slug: 'tekken-8', nom: 'Tekken 8', code: 'TK8' }],
    departements: [{ cle: 'littoral', nom: 'Littoral' }],
    teams: [{ slug: 'cotonou-titans', nom: 'Cotonou Titans', tag: 'CTN' }],
  },
};

test('garde les choix que l’API propose, et le numéro de page qu’elle rend', () => {
  const criteres = {
    q: 'sè',
    jeu: 'tekken-8',
    departement: 'littoral',
    team: 'cotonou-titans',
    lettre: 'S',
    sens: 'desc' as const,
    page: 999,
  };

  expect(criteresAppliques(criteres, ANNUAIRE)).toEqual({ ...criteres, page: 2 });
});

test('écarte les choix absents des filtres, et la première page', () => {
  const criteres = { jeu: 'inconnu', departement: 'inconnu', team: 'inconnue', page: 3 };

  expect(criteresAppliques(criteres, { ...ANNUAIRE, page: 1 })).toEqual({});
});

test('des filtres vides ne laissent aucun choix', () => {
  const vides = { ...ANNUAIRE, page: 1, filtres: { jeux: [], departements: [], teams: [] } };

  expect(criteresAppliques({ jeu: 'tekken-8', q: 'a' }, vides)).toEqual({ q: 'a' });
});

test('écrit les paramètres dans l’ordre de l’adresse, sans valeur vide', () => {
  const criteres = {
    page: 2,
    sens: 'desc' as const,
    tri: 'tournois' as const,
    lettre: 'S',
    team: 'cotonou-titans',
    departement: 'littoral',
    jeu: 'tekken-8',
    q: 'sè',
  };

  expect(Object.entries(parametresDe(criteres, 'cartes'))).toEqual([
    ['q', 'sè'],
    ['jeu', 'tekken-8'],
    ['departement', 'littoral'],
    ['team', 'cotonou-titans'],
    ['lettre', 'S'],
    ['tri', 'tournois'],
    ['sens', 'desc'],
    ['vue', 'cartes'],
    ['page', '2'],
  ]);
  expect(parametresDe({ q: undefined, page: undefined }, 'tableau')).toEqual({});
});
