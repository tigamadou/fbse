import { afterEach, describe, expect, test, vi } from 'vitest';
import { formaterJour, formaterJourMois, formaterMoisEntier, formaterPeriode } from './dates';

afterEach(() => {
  vi.unstubAllEnvs();
});

const verifier = () => {
  expect(formaterJour('2026-10-10', 'fr')).toBe('Samedi 10 octobre');
  expect(formaterJour('2026-10-10', 'en')).toBe('Saturday 10 October');
  expect(formaterJour('2026-10-01', 'fr')).toBe('Jeudi 1er octobre');
  expect(formaterJour('2026-10-01', 'en')).toBe('Thursday 1 October');
  expect(formaterJourMois('2026-10-10', 'fr')).toBe('10 octobre');
  expect(formaterJourMois('2026-10-01', 'fr')).toBe('1er octobre');
  expect(formaterJourMois('2026-10-01', 'en')).toBe('1 October');
  expect(formaterMoisEntier('2026-10', 'fr')).toBe('Octobre 2026');
  expect(formaterMoisEntier('2027-01', 'en')).toBe('January 2027');
  expect(formaterPeriode('2026-10-10', '2026-10-12', 'fr')).toBe('10 – 12 oct.');
  expect(formaterPeriode('2026-10-10', '2026-10-12', 'en')).toBe('10 – 12 Oct');
  expect(formaterPeriode('2026-09-28', '2026-10-03', 'fr')).toBe('28 sept. – 3 oct.');
  expect(formaterPeriode('2026-09-28', '2026-10-03', 'en')).toBe('28 Sept – 3 Oct');
  expect(formaterPeriode('2026-10-01', '2026-10-03', 'fr')).toBe('1er – 3 oct.');
  expect(formaterPeriode('2026-12-28', '2027-01-03', 'fr')).toBe('28 déc. 2026 – 3 janv. 2027');
  expect(formaterPeriode('2026-12-28', '2027-01-03', 'en')).toBe('28 Dec 2026 – 3 Jan 2027');
};

describe('dates du calendrier', () => {
  test('en français et en anglais', verifier);

  test.each(['Pacific/Kiritimati', 'Pacific/Pago_Pago'])('les mêmes quel que soit le fuseau (%s)', (fuseau) => {
    vi.stubEnv('TZ', fuseau);

    verifier();
  });
});
