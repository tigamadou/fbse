import { expect, test } from 'vitest';
import { formaterEcheance } from './dates';

test.each(['2027-02', '2027-02-01'])('au mois près (%s), aucun jour n’est écrit', (debut) => {
  expect(formaterEcheance({ debut, precision: 'mois' }, 'fr')).toBe('févr. 2027');
  expect(formaterEcheance({ debut, precision: 'mois' }, 'en')).toBe('Feb 2027');
});

test('au jour près, le format commun des dates', () => {
  const echeance = { debut: '2026-11-15', precision: 'jour' } as const;

  expect(formaterEcheance(echeance, 'fr')).toBe('dim. 15 nov. 2026');
  expect(formaterEcheance(echeance, 'en')).toContain('15 Nov 2026');
});
