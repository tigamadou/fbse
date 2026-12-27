import { describe, expect, test } from 'vitest';
import type { AnnuaireCommunautes, CriteresCommunautes } from '@/api/communautes';
import { criteresAppliques, lireCriteres, parametresDe } from './criteres';

const cent = '🎮'.repeat(100);

describe('lireCriteres', () => {
  test.each<[string, string, CriteresCommunautes[keyof CriteresCommunautes]]>([
    ['q', '  tkc ', 'tkc'],
    ['q', 'a\u0000b', 'ab'],
    ['q', `${cent}🎮`, cent],
    ['q', ' \u0000 ', undefined],
    ['q', '', undefined],
    ['jeu', 'tekken-8', 'tekken-8'],
    ['jeu', '..', undefined],
    ['jeu', 'a/b', undefined],
    ['jeu', '', undefined],
    ['departement', 'oueme', 'oueme'],
    ['departement', 'é', undefined],
    ['departement', 'a'.repeat(201), undefined],
    ['ville', 'Sèmè Kpodji', 'Sèmè Kpodji'],
    ['ville', '🎮'.repeat(60), '🎮'.repeat(60)],
    ['ville', 'a'.repeat(61), undefined],
    ['ville', '', undefined],
    ['type', 'joueurs', 'joueurs'],
    ['type', 'feminine', 'feminine'],
    ['type', 'scolaire', 'scolaire'],
    ['type', 'x', undefined],
    ['tri', 'nom', 'nom'],
    ['tri', 'membres', undefined],
    ['page', '2', 2],
    ['page', '0', undefined],
    ['page', '1', undefined],
    ['page', '1e3', undefined],
    ['page', '9'.repeat(30), undefined],
  ])('%s=%s', (nom, valeur, attendu) => {
    expect(lireCriteres({ [nom]: valeur })[nom as keyof CriteresCommunautes]).toBe(attendu);
  });

  test('sans paramètre, aucun critère ; « sens » est toujours ignoré', () => {
    expect(Object.values(lireCriteres({ sens: 'desc' })).filter(Boolean)).toEqual([]);
  });

  test('d’un paramètre répété, le premier', () => {
    expect(lireCriteres({ jeu: ['a', 'b'], q: ['x', 'y'] })).toMatchObject({ jeu: 'a', q: 'x' });
  });
});

const annuaire = (page: number): AnnuaireCommunautes => ({
  base: 20,
  total: 20,
  page,
  par_page: 12,
  membres: 0,
  departements: 0,
  communautes: [],
  filtres: {
    jeux: [{ slug: 'tekken-8', nom: 'Tekken 8', code: 'TK8' }],
    villes: ['Cotonou'],
    departements: [{ cle: 'littoral', nom: 'Littoral' }],
  },
});

describe('criteresAppliques', () => {
  const connus: CriteresCommunautes = {
    q: 'a',
    jeu: 'tekken-8',
    ville: 'Cotonou',
    departement: 'littoral',
    type: 'feminine',
    tri: 'nom',
  };

  test('les valeurs proposées restent', () => {
    expect(criteresAppliques(connus, annuaire(1))).toEqual(connus);
  });

  test('les valeurs inconnues tombent', () => {
    const inconnus = { jeu: 'x', ville: 'Ailleurs', departement: 'x' };

    expect(Object.values(criteresAppliques(inconnus, annuaire(1))).filter(Boolean)).toEqual([]);
  });

  test('la page est celle que l’API a servie, omise à 1', () => {
    expect(criteresAppliques({ page: 999 }, annuaire(2)).page).toBe(2);
    expect(criteresAppliques({ page: 999 }, annuaire(1)).page).toBeUndefined();
  });
});

describe('parametresDe', () => {
  test('écrit les critères dans leur ordre', () => {
    const criteres: CriteresCommunautes = {
      page: 2,
      tri: 'nom',
      type: 'joueurs',
      departement: 'littoral',
      ville: 'Cotonou',
      jeu: 'tekken-8',
      q: 'a',
    };

    expect(Object.entries(parametresDe(criteres))).toEqual([
      ['q', 'a'],
      ['jeu', 'tekken-8'],
      ['ville', 'Cotonou'],
      ['departement', 'littoral'],
      ['type', 'joueurs'],
      ['tri', 'nom'],
      ['page', '2'],
    ]);
  });

  test('aucune clé vide', () => {
    expect(parametresDe({ q: undefined, jeu: undefined })).toEqual({});
  });
});
