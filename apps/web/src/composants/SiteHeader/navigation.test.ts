import { describe, expect, test } from 'vitest';
import { NAVIGATION, PAGES, PIED } from '@/config/navigation';
import habillageEn from '@/i18n/dictionnaires/habillage.en';
import habillageFr from '@/i18n/dictionnaires/habillage.fr';
import { colonnesPied, courant, liensPrincipaux, parChemin, toutesDisponibles } from './navigation';

const toutes = toutesDisponibles(PAGES);
const avec = (...cles: (keyof typeof PAGES)[]) =>
  Object.fromEntries(
    Object.entries(PAGES).map(([cle, page]) => [cle, { ...page, disponible: cles.includes(page.cle) }]),
  ) as typeof PAGES;

test('parChemin ne rend qu’une page disponible', () => {
  expect(parChemin(toutes, '/recherche')?.cle).toBe('recherche');
  expect(parChemin(PAGES, '/recherche')).toBeUndefined();
  expect(parChemin(toutes, '/inconnu')).toBeUndefined();
});

test("ne garde que les pages disponibles, dans l'ordre du registre", () => {
  const liens = liensPrincipaux(avec('actualites', 'jeux'));

  expect(liens.map((page) => page.cle)).toEqual(['jeux', 'actualites']);
});

test('retire une colonne du pied sans page disponible', () => {
  const colonnes = colonnesPied(avec('contact', 'cgu'));

  expect(colonnes.map((c) => [c.rubrique, c.pages.map((p) => p.cle)])).toEqual([
    ['federation', ['contact']],
    ['legal', ['cgu']],
  ]);
});

test('ne modifie pas le registre réel', () => {
  const avant = structuredClone(PAGES);
  toutesDisponibles(PAGES);

  expect(PAGES).toEqual(avant);
  expect(Object.values(toutes).every((page) => page.disponible)).toBe(true);
});

describe('courant', () => {
  const etat = (cle: keyof typeof PAGES, chemin: string) => courant(toutes[cle], chemin, toutes);

  test('allume la rubrique Compétitions sur /circuits', () => {
    expect(etat('tournois', '/circuits')).toBe('true');
    expect(etat('tournois', '/circuits/national')).toBe('true');
  });

  test("n'allume pas Jeux sur /teams", () => {
    expect(etat('jeux', '/teams')).toBeUndefined();
    expect(etat('teams', '/teams')).toBe('page');
  });

  test('donne « page » sur la page exacte et « true » sur une fiche', () => {
    expect(etat('jeux', '/jeux')).toBe('page');
    expect(etat('jeux', '/jeux/tekken-8')).toBe('true');
    expect(etat('federation', '/federation/bureau')).toBe('true');
  });

  test('n’allume rien sur l’accueil ni sur une page sans rubrique', () => {
    for (const cle of NAVIGATION) {
      expect(etat(cle, '/')).toBeUndefined();
      expect(etat(cle, '/recherche')).toBeUndefined();
    }
  });
});

test.each([
  ['fr', habillageFr],
  ['en', habillageEn],
])('chaque page de NAVIGATION et de PIED a un libellé non vide en %s', (_langue, textes) => {
  for (const cle of NAVIGATION) expect(textes.navigation[cle]).toBeTruthy();
  for (const cle of PIED.flatMap((colonne) => colonne.pages)) expect(textes.pages[cle]).toBeTruthy();
  for (const { rubrique } of PIED) expect(textes.rubriques[rubrique]).toBeTruthy();
});

test('sur /calendrier, Compétitions est la rubrique courante', () => {
  expect(courant(toutes.tournois, '/calendrier', toutes)).toBe('true');
});
