import { expect, test } from 'vitest';
import { textesDuPrefixe, textesPartage } from '@/composants/SharePanel/textes';

test.each([
  ['fr', 'Partager la sélection', 'Scannez pour voir la sélection'],
  ['en', 'Share the national team', 'Scan to view the national team'],
] as const)('préfixe s : ses textes (%s)', (langue, titre, invitation) => {
  expect(textesDuPrefixe(textesPartage(langue), 's')).toEqual({ titre, invitation });
});
