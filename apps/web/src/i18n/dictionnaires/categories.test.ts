import { expect, test } from 'vitest';
import en from './categories.en';
import fr from './categories.fr';

test('chaque catégorie a son nom dans les deux langues', () => {
  expect(fr).toEqual({
    competition: 'Compétition',
    institution: 'Institution',
    selection: 'Sélection nationale',
    communaute: 'Communauté',
  });
  expect(en).toEqual({
    competition: 'Competition',
    institution: 'Institution',
    selection: 'National team',
    communaute: 'Community',
  });
});
