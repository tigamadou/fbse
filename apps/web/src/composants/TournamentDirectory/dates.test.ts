import { afterEach, expect, test, vi } from 'vitest';
import { anneeEnCours, jourCourt, morceaux } from './dates';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.useRealTimers();
});

test('découpe une date en français et en anglais', () => {
  expect(morceaux('2026-10-10', 'fr')).toEqual({ numero: '10', semaine: 'sam.', mois: 'oct.', annee: '2026' });
  expect(morceaux('2026-10-10', 'en')).toEqual({ numero: '10', semaine: 'Sat', mois: 'Oct', annee: '2026' });
  expect([jourCourt('2026-10-20', 'fr'), jourCourt('2026-10-20', 'en')]).toEqual(['20 oct.', '20 Oct']);
});

test.each(['Pacific/Auckland', 'America/Los_Angeles'])('le jour ne glisse pas quand le serveur est à %s', (fuseau) => {
  vi.stubEnv('TZ', fuseau);

  expect(morceaux('2026-12-31', 'fr')).toMatchObject({ numero: '31', mois: 'déc.', annee: '2026' });
  expect(morceaux('2027-01-01', 'fr')).toMatchObject({ numero: '1', mois: 'janv.', annee: '2027' });
  expect(jourCourt('2026-12-31', 'en')).toBe('31 Dec');
});

test.each([
  ['2026-12-31T22:30:00Z', '2026'],
  ['2026-12-31T23:30:00Z', '2027'],
])('à %s, l’année en cours au Bénin est %s', (instant, annee) => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(instant));

  expect(anneeEnCours()).toBe(annee);
});
