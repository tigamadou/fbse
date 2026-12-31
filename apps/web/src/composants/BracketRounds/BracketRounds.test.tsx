import { gzipSync } from 'node:zlib';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, test, vi } from 'vitest';
import type { Bracket, Tableau } from '@/api/bracket';
import { bracket, match, tableauDouble } from '@/app/[langue]/(demo)/demo/composants/c-bracket-match/donnees';
import { BracketRounds } from './BracketRounds';

const double = (participants = 13) => bracket({ matchs: tableauDouble(participants), participants });

const adresseTour = (tableau: Tableau, tour: number) => `?tableau=${tableau}&tour=${tour}`;

function rendre(
  donnees: Bracket = double(),
  { tableau = 'gagnants' as Tableau, tour = 2, langue = 'fr' as 'fr' | 'en', adresseMatch = (n: number) => `?m=${n}` },
) {
  return renderToStaticMarkup(
    <BracketRounds
      bracket={donnees}
      langue={langue}
      tableau={tableau}
      tour={tour}
      adresseTour={adresseTour}
      adresseMatch={adresseMatch}
    />,
  );
}

/** Les numéros des cartes, dans l'ordre. */
const numeros = (html: string) => [...html.matchAll(/__entete"><span>M(\d+)/g)].map(([, n]) => Number(n));
const titre = (html: string) => /<h2[^>]*>([^<]*)<\/h2>/.exec(html)?.[1];
const sousTitres = (html: string) => [...html.matchAll(/<h3[^>]*>([^<]*)<\/h3>/g)].map(([, t]) => t);
const liens = (html: string, motif: RegExp) => [...html.matchAll(motif)].map(([, a]) => a);
const toursVoisins = (html: string) => liens(html, /<a class="c-bracket-rounds__fleche" href="([^"]*)"/g);
const tableaux = (html: string) => liens(html, /<a class="c-bracket-rounds__tableau[^"]*"[^>]*>([^<]*)<\/a>/g);

test('les seuls matchs du tableau et du tour demandés, par position', () => {
  const donnees = double();
  donnees.matchs.reverse();
  const adresseMatch = vi.fn((n: number) => `?m=${n}`);
  const html = rendre(donnees, { adresseMatch });

  expect(numeros(html)).toEqual([9, 10, 11, 12]);
  expect(titre(html)).toBe('Quarts de finale');
  expect(adresseMatch.mock.calls.flat()).toEqual([9, 10, 11, 12]);
  expect(html).toContain('<ol class="c-bracket-rounds__matchs" role="list">');
});

test('jamais d’adresse demandée pour un bye', () => {
  const adresseMatch = vi.fn((n: number) => `?m=${n}`);
  const html = rendre(double(), { tour: 1, adresseMatch });

  expect(numeros(html)).toHaveLength(8);
  expect(adresseMatch).toHaveBeenCalledTimes(5);
});

test('le titre, la position écrite et les points du tour', () => {
  const html = rendre(double(), { tour: 2 });

  expect(html).toContain('<p class="u-sr-only">Tour 2 sur 4</p>');
  expect(html).toMatch(/<span class="c-bracket-rounds__points" aria-hidden="true">(<span[^>]*><\/span>){4}<\/span>/);
  expect(html.match(/c-bracket-rounds__point is-courant/g)).toHaveLength(1);
});

test('les tours voisins, avec un nom lu', () => {
  const html = rendre(double(), { tour: 2 });

  expect(toursVoisins(html)).toEqual(['?tableau=gagnants&amp;tour=1', '?tableau=gagnants&amp;tour=3']);
  expect(html).toContain('<span aria-hidden="true">←</span><span class="u-sr-only">Tour précédent</span>');
  expect(html).toContain('<span aria-hidden="true">→</span><span class="u-sr-only">Tour suivant</span>');
});

test.each([
  [1, '?tableau=gagnants&amp;tour=2'],
  [4, '?tableau=gagnants&amp;tour=3'],
])('au tour %i, un seul voisin et une case vide à la place de l’autre', (tour, adresse) => {
  const html = rendre(double(), { tour });

  expect(toursVoisins(html)).toEqual([adresse]);
  expect(html).toContain('<span class="c-bracket-rounds__vide" aria-hidden="true"></span>');
});

test.each([
  [0, 'Huitièmes de finale'],
  [99, 'Finale gagnants'],
])('un tour hors bornes (%i) est ramené dans les bornes', (tour, attendu) => {
  expect(titre(rendre(double(), { tour }))).toBe(attendu);
});

test('un tableau absent : le premier présent', () => {
  const simple = bracket({ matchs: [match({ tour: 1, tours: 1, format: 'simple' })] });

  expect(titre(rendre(simple, { tableau: 'perdants' }))).toBe('Finale');
});

describe('sélecteur de tableau', () => {
  test('trois entrées en double élimination, la courante signalée, chacune vers son premier tour', () => {
    const html = rendre(double(), { tableau: 'perdants', tour: 3 });

    expect(tableaux(html)).toEqual(['Gagnants', 'Perdants', 'Grande finale']);
    expect(html).toContain(
      '<a class="c-bracket-rounds__tableau is-actif" aria-current="true" href="?tableau=perdants&amp;tour=1">',
    );
    expect(html.match(/aria-current/g)).toHaveLength(1);
    expect(html).toContain('<nav class="c-bracket-rounds__tableaux" aria-label="Tableaux">');
  });

  test('deux entrées sans grande finale', () => {
    const sans = double();
    sans.matchs = sans.matchs.filter(({ tableau }) => tableau !== 'grande-finale');

    expect(tableaux(rendre(sans, {}))).toEqual(['Gagnants', 'Perdants']);
  });

  test('absent en élimination simple et en poules', () => {
    const simple = bracket({ matchs: [match({ format: 'simple' })] });
    const poules = bracket({ matchs: [match({ tableau: 'poule', format: 'poules', groupe: 1 })] });

    for (const donnees of [simple, poules]) expect(rendre(donnees, {})).not.toContain('aria-label="Tableaux"');
  });
});

describe('petite finale', () => {
  const avec = bracket({
    matchs: [
      match({ numero: 1, format: 'simple', tour: 1, tours: 2 }),
      match({ numero: 2, format: 'simple', tour: 1, tours: 2, position: 2 }),
      match({ numero: 3, format: 'simple', tour: 2, tours: 2 }),
      match({ numero: 4, format: 'simple', tableau: 'petite-finale', tour: 2, tours: 2 }),
    ],
  });

  test('sous la finale, au dernier tour seulement', () => {
    const fin = rendre(avec, { tour: 2 });

    expect(numeros(fin)).toEqual([3, 4]);
    expect(sousTitres(fin)).toEqual(['Match pour la 3e place']);
    expect(numeros(rendre(avec, { tour: 1 }))).toEqual([1, 2]);
  });

  test('demandée par son tableau : le dernier tour', () => {
    expect(numeros(rendre(avec, { tableau: 'petite-finale', tour: 1 }))).toEqual([3, 4]);
  });
});

test('une grande finale à deux matchs fait deux tours', () => {
  const premier = rendre(double(), { tableau: 'grande-finale', tour: 1 });
  const second = rendre(double(), { tableau: 'grande-finale', tour: 2 });

  expect([titre(premier), titre(second)]).toEqual(['Grande finale', 'Grande finale, second match']);
  expect([numeros(premier), numeros(second)]).toEqual([[30], [31]]);
});

describe('poules et championnat', () => {
  const poule = (numero: number, groupe: number, position: number, format: 'poules' | 'championnat') =>
    match({ numero, groupe, position, format, tableau: 'poule', tour: 1, tours: 3, journee: 1 });
  const phase = (format: 'poules' | 'championnat') => [{ ordre: 1, format, manches: 3, finie: false }];

  test('un titre par poule, et un titre de tour sans poule', () => {
    const donnees = bracket({
      phases: phase('poules'),
      matchs: [poule(3, 2, 1, 'poules'), poule(2, 1, 2, 'poules'), poule(1, 1, 1, 'poules')],
    });
    const html = rendre(donnees, { tableau: 'poule', tour: 1 });

    expect(titre(html)).toBe('Journée 1');
    expect(sousTitres(html)).toEqual(['Poule 1', 'Poule 2']);
    expect(numeros(html)).toEqual([1, 2, 3]);
    expect(html.match(/<ol /g)).toHaveLength(2);
  });

  test('le championnat d’une autre phase ne retire pas les titres des poules affichées', () => {
    const donnees = bracket({
      phase: 2,
      phases: [...phase('championnat'), { ordre: 2, format: 'poules', manches: 3, finie: false }],
      matchs: [poule(1, 1, 1, 'poules'), poule(2, 2, 1, 'poules')],
    });
    const html = rendre(donnees, { tableau: 'poule', tour: 1 });

    expect(sousTitres(html)).toEqual(['Poule 1', 'Poule 2']);
  });

  test('aucun titre de poule en championnat', () => {
    const donnees = bracket({ phases: phase('championnat'), matchs: [poule(1, 1, 1, 'championnat')] });
    const html = rendre(donnees, { tableau: 'poule', tour: 1 });

    expect(sousTitres(html)).toEqual([]);
    expect(html.match(/<ol /g)).toHaveLength(1);
  });
});

test('au-delà de neuf tours, ils se suivent dans l’ordre des nombres', () => {
  const html = rendre(double(128), { tableau: 'perdants', tour: 2 });

  expect(html).toContain('<p class="u-sr-only">Tour 2 sur 12</p>');
  expect(toursVoisins(html)).toEqual(['?tableau=perdants&amp;tour=1', '?tableau=perdants&amp;tour=3']);
});

test.each([
  ['fr', 'Aucun match pour le moment.'],
  ['en', 'No match yet.'],
] as const)('sans match (%s) : la phrase, aucune liste', (langue, phrase) => {
  const html = rendre(bracket(), { langue });

  expect(html).toContain(`>${phrase}</p>`);
  expect(html).not.toMatch(/<(ol|nav|h2)/);
});

test('en anglais', () => {
  const html = rendre(double(), { langue: 'en' });

  expect(tableaux(html)).toEqual(['Winners', 'Losers', 'Grand final']);
  expect(titre(html)).toBe('Quarter-finals');
  expect(html).toContain('Previous round');
});

test('un tableau de 128 ne rend que son tour, sous 8 Ko compressés', () => {
  const html = rendre(double(128), { tour: 1 });

  expect(numeros(html)).toEqual(Array.from({ length: 64 }, (_, i) => i + 1));
  expect(gzipSync(html).length).toBeLessThanOrEqual(8 * 1024);
});
