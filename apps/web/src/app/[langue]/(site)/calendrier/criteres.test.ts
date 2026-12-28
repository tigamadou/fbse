import { describe, expect, test } from 'vitest';
import type { Calendrier, TournoiCalendrier } from '@/api/calendrier';
import { adresseCalendrier, depuisDe, filtresAppliques, jourChoisi, lireDemande, nombreDuMois } from './criteres';

const tournoi = (slug: string): TournoiCalendrier => ({
  slug,
  nom: slug,
  langue: 'fr',
  debut: '2026-10-10',
  fin: '2026-10-10',
  statut: 'a-venir',
  jeux: [],
  format: null,
  en_ligne: true,
  lieu: 'En ligne',
});

/** Les jours cités seulement : la grille complète ne change rien aux règles. */
const calendrier = (autres: Partial<Calendrier> = {}): Calendrier => ({
  mois: '2026-10',
  precedent: null,
  suivant: null,
  aujourdhui: '2026-10-06',
  jours: [
    { jour: '2026-09-28', tournois: ['voisin'] },
    { jour: '2026-10-01', tournois: [] },
    { jour: '2026-10-03', tournois: ['passe'] },
    { jour: '2026-10-10', tournois: ['long', 'court'] },
    { jour: '2026-10-11', tournois: ['long'] },
    { jour: '2026-10-12', tournois: ['long'] },
    { jour: '2026-11-01', tournois: ['apres'] },
  ],
  tournois: Object.fromEntries(['voisin', 'passe', 'long', 'court', 'apres'].map((s) => [s, tournoi(s)])),
  filtres: {
    jeux: [{ slug: 'tekken-8', nom: 'Tekken 8', code: 'TK8' }],
    departements: [{ cle: 'littoral', nom: 'Littoral' }],
  },
  ...autres,
});

describe('la forme des paramètres', () => {
  test('tout paramètre de forme valide est gardé', () => {
    expect(lireDemande({ mois: '2026-10', jour: '10', jeu: 'tekken-8', departement: 'en-ligne' })).toEqual({
      mois: '2026-10',
      jour: 10,
      jeu: 'tekken-8',
      departement: 'en-ligne',
    });
  });

  test('sans paramètre ou vides : une demande vide', () => {
    expect(lireDemande({})).toEqual({});
    expect(lireDemande({ mois: '', jour: '', jeu: '', departement: '' })).toEqual({});
  });

  test.each(['2026-13', '2026-1', '1999-12', 'abc', '2026-10-01'])('mois « %s » refusé', (mois) => {
    expect(lireDemande({ mois })).toEqual({});
  });

  test('d’un paramètre répété, la première valeur', () => {
    expect(lireDemande({ mois: ['2026-11', '2026-12'], jeu: ['a', 'b'] })).toEqual({ mois: '2026-11', jeu: 'a' });
    expect(lireDemande({ mois: ['abc', '2026-12'] })).toEqual({});
  });

  test.each(['0', '05', '32', '1e1', '-1', '1.5'])('jour « %s » refusé', (jour) => {
    expect(lireDemande({ jour })).toEqual({});
  });

  test.each(['1', '9', '10', '29', '31'])('jour « %s » gardé', (jour) => {
    expect(lireDemande({ jour })).toEqual({ jour: Number(jour) });
  });

  test('un mois refusé écarte le jour', () => {
    expect(lireDemande({ mois: 'abc', jour: '10' })).toEqual({});
  });

  test.each(['..', 'a b', 'é', 'x'.repeat(201)])('jeu et département « %s » refusés', (valeur) => {
    expect(lireDemande({ jeu: valeur, departement: valeur })).toEqual({});
  });
});

describe('les filtres appliqués', () => {
  test('ceux que l’API propose, et « En ligne »', () => {
    expect(filtresAppliques({ jeu: 'tekken-8', departement: 'littoral' }, calendrier())).toEqual({
      jeu: 'tekken-8',
      departement: 'littoral',
    });
    expect(filtresAppliques({ departement: 'en-ligne' }, calendrier())).toEqual({ departement: 'en-ligne' });
  });

  test('une valeur inconnue est écartée', () => {
    expect(filtresAppliques({ jeu: 'zz', departement: 'zz' }, calendrier())).toEqual({});
    expect(filtresAppliques({ jeu: 'en-ligne' }, calendrier())).toEqual({});
    expect(filtresAppliques({}, calendrier())).toEqual({});
  });
});

describe('le jour choisi', () => {
  const vide = (mois: string, aujourdhui = '2026-10-06') => calendrier({ mois, aujourdhui, jours: [] });

  test('1. le jour demandé, avec ou sans le mois', () => {
    expect(jourChoisi({ jour: 3 }, calendrier())).toBe('2026-10-03');
    expect(jourChoisi({ mois: '2026-10', jour: 31 }, calendrier())).toBe('2026-10-31');
  });

  test('le jour d’un autre mois que celui servi est écarté', () => {
    expect(jourChoisi({ mois: '2026-11', jour: 3 }, calendrier())).toBe('2026-10-06');
  });

  test.each([
    ['2027-02', 31, '2027-02-01'],
    ['2027-02', 29, '2027-02-01'],
    ['2028-02', 29, '2028-02-29'],
    ['2026-11', 31, '2026-11-01'],
  ])('en %s, le jour %i donne %s', (mois, jour, attendu) => {
    expect(jourChoisi({ mois, jour }, vide(mois))).toBe(attendu);
  });

  test('2. aujourd’hui, s’il est dans le mois', () => {
    expect(jourChoisi({}, calendrier())).toBe('2026-10-06');
  });

  test('3. sinon le premier jour du mois qui a un tournoi, jours voisins exclus', () => {
    expect(jourChoisi({}, calendrier({ aujourdhui: '2026-09-28' }))).toBe('2026-10-03');
  });

  test('4. sinon le 1er', () => {
    expect(jourChoisi({}, vide('2027-01'))).toBe('2027-01-01');
  });
});

describe('les adresses', () => {
  test('sans rien', () => {
    expect(adresseCalendrier('fr', {})).toBe('/calendrier');
    expect(adresseCalendrier('en', { mois: null })).toBe('/en/calendrier');
  });

  test('dans l’ordre : mois, jour, jeu, département', () => {
    expect(adresseCalendrier('fr', { departement: 'littoral', jeu: 'tekken-8', mois: '2027-01' })).toBe(
      '/calendrier?mois=2027-01&jeu=tekken-8&departement=littoral',
    );
    expect(adresseCalendrier('en', { departement: 'littoral', jeu: 'tekken-8', jour: '2026-10-05' })).toBe(
      '/en/calendrier?mois=2026-10&jour=5&jeu=tekken-8&departement=littoral',
    );
  });

  test('le mois d’un jour est le sien, même voisin du mois affiché', () => {
    expect(adresseCalendrier('fr', { mois: '2026-10', jour: '2026-09-28' })).toBe('/calendrier?mois=2026-09&jour=28');
  });
});

describe('l’agenda et les comptes', () => {
  test.each([
    ['2026-10', '2026-10-06'],
    ['2026-09', '2026-09-01'],
    ['2027-01', '2027-01-01'],
  ])('en %s, depuis %s', (mois, attendu) => {
    expect(depuisDe(calendrier({ mois }))).toBe(attendu);
  });

  test('chaque tournoi du mois compte une fois, les jours voisins non', () => {
    expect(nombreDuMois(calendrier())).toBe(3);
    expect(nombreDuMois(calendrier(), '2026-10-06')).toBe(2);
    expect(nombreDuMois(calendrier(), '2026-10-13')).toBe(0);
  });
});
