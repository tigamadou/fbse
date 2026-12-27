import { expect, test } from 'vitest';
import type { AnnuaireAssociations } from '@/api/associations';
import { criteresAppliques, lireCriteres, parametresDe } from './criteres';

test.each([
  ['q', 'cec', 'cec'],
  ['q', '  cec\u0000  ', 'cec'],
  ['q', '🎮'.repeat(101), '🎮'.repeat(100)],
  ['jeu', 'tekken-8', 'tekken-8'],
  ['ville', 'Abomey-Calavi', 'Abomey-Calavi'],
  ['ville', ' Sèmè Kpodji ', ' Sèmè Kpodji '],
  ['ville', 'é'.repeat(60), 'é'.repeat(60)],
  ['departement', 'atlantique', 'atlantique'],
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
  ['page', 'abc'],
  ['page', '1'],
  ['page', '-2'],
  ['page', '99999999999999999999'],
  ['tri', 'anciennete'],
])('écarte %s=« %s »', (nom, valeur) => {
  expect(lireCriteres({ [nom]: valeur })).toEqual({});
});

test('d’un paramètre répété, seule la première valeur compte', () => {
  expect(lireCriteres({ ville: ['Cotonou', 'Parakou'] })).toEqual({ ville: 'Cotonou' });
});

const ANNUAIRE: AnnuaireAssociations = {
  base: 14,
  total: 14,
  page: 2,
  par_page: 12,
  departements: 1,
  associations: [],
  filtres: {
    departements: [{ cle: 'atlantique', nom: 'Atlantique' }],
    villes: ['Abomey Calavi'],
    jeux: [{ slug: 'tekken-8', nom: 'Tekken 8', code: 'TK8' }],
  },
};

test('garde les choix que l’API propose, et le numéro de page qu’elle rend', () => {
  const criteres = { q: 'cec', departement: 'atlantique', ville: 'Abomey Calavi', jeu: 'tekken-8', page: 9 };

  expect(criteresAppliques(criteres, ANNUAIRE)).toEqual({ ...criteres, page: 2 });
});

test('écarte les choix absents des filtres, et la première page', () => {
  const criteres = { jeu: 'inconnu', ville: 'inconnue', departement: 'inconnu', page: 3 };

  expect(criteresAppliques(criteres, { ...ANNUAIRE, page: 1 })).toEqual({});
});

test('écrit les paramètres dans l’ordre de l’adresse, sans valeur vide', () => {
  const criteres = { page: 2, jeu: 'tekken-8', ville: 'Abomey Calavi', departement: 'atlantique', q: 'cec' };

  expect(Object.entries(parametresDe(criteres))).toEqual([
    ['q', 'cec'],
    ['departement', 'atlantique'],
    ['ville', 'Abomey Calavi'],
    ['jeu', 'tekken-8'],
    ['page', '2'],
  ]);
  expect(parametresDe({ q: undefined })).toEqual({});
});
