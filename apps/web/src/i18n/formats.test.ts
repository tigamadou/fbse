import { expect, test } from 'vitest';
import { formaterDate, formaterHeure, formaterMois, formaterNombre } from './formats';

test('la date est celle de Porto-Novo, pas celle d’UTC', () => {
  const date = new Date('2026-10-09T23:30:00Z');

  expect(formaterDate(date, 'fr')).toBe('sam. 10 oct. 2026');
  expect(formaterDate(date, 'en')).toBe('Sat, 10 Oct 2026');
});

test.each([
  ['2026-10-10T09:00:00Z', '10\u00a0h\u00a000', '10:00'],
  ['2026-10-10T08:05:00Z', '9\u00a0h\u00a005', '09:05'],
  ['2026-10-09T23:00:00Z', '0\u00a0h\u00a000', '00:00'],
])('heure de %s', (instant, francais, anglais) => {
  expect(formaterHeure(new Date(instant), 'fr')).toBe(francais);
  expect(formaterHeure(new Date(instant), 'en')).toBe(anglais);
});

test.each([
  ['2024-05', 'mai 2024', 'May 2024'],
  ['2027-02', 'févr. 2027', 'Feb 2027'],
  ['2027-01', 'janv. 2027', 'Jan 2027'],
])('écrit le mois et l’année de %s', (mois, francais, anglais) => {
  expect(formaterMois(mois, 'fr')).toBe(francais);
  expect(formaterMois(mois, 'en')).toBe(anglais);
});

test('nombres', () => {
  expect(formaterNombre(1284, 'fr')).toBe('1\u202f284');
  expect(formaterNombre(1284, 'en')).toBe('1,284');
});
