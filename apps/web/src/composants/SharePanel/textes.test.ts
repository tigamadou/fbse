import { expect, test } from 'vitest';
import { textesDuPrefixe, textesPartage } from './textes';

test.each([
  ['fr', "Partager le lien d'inscription", 'Scannez pour vous inscrire'],
  ['en', 'Share the registration link', 'Scan to register'],
] as const)('préfixe connu : ses textes (%s)', (langue, titre, invitation) => {
  expect(textesDuPrefixe(textesPartage(langue), 'i')).toEqual({ titre, invitation });
});

test.each(['t', 'constructor'])('préfixe inconnu (%s) : texte général', (prefixe) => {
  expect(textesDuPrefixe(textesPartage('fr'), prefixe)).toEqual({
    titre: 'Partager',
    invitation: 'Scannez pour ouvrir la page',
  });
});

test('les libellés suivent la langue', () => {
  expect(textesPartage('fr').nomQr('fbse.bj/t/otk3')).toBe('QR code vers fbse.bj/t/otk3');
  expect(textesPartage('en').nomQr('fbse.bj/t/otk3')).toBe('QR code to fbse.bj/t/otk3');
});

test.each([
  ['fr', "Partager l'article", "Scannez pour lire l'article"],
  ['en', 'Share the article', 'Scan to read the article'],
] as const)('préfixe a : ses textes (%s)', (langue, titre, invitation) => {
  expect(textesDuPrefixe(textesPartage(langue), 'a')).toEqual({ titre, invitation });
});

test.each([
  ['fr', 'Partager le jeu', 'Scannez pour voir le jeu'],
  ['en', 'Share the game', 'Scan to view the game'],
] as const)('préfixe g : ses textes (%s)', (langue, titre, invitation) => {
  expect(textesDuPrefixe(textesPartage(langue), 'g')).toEqual({ titre, invitation });
});
