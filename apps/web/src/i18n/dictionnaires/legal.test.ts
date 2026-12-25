import { expect, test } from 'vitest';
import en from './legal.en';
import fr from './legal.fr';

test.each([
  [
    fr,
    [
      'Mentions légales',
      "Conditions générales d'utilisation",
      'Politique de confidentialité',
      'Protection des mineurs',
    ],
  ],
  [en, ['Legal notice', 'Terms of use', 'Privacy policy', 'Protection of minors']],
])('porte les quatre titres longs', (textes, titres) => {
  expect(
    (['mentions-legales', 'cgu', 'confidentialite', 'protection-des-mineurs'] as const).map(
      (cle) => textes.titres[cle],
    ),
  ).toEqual(titres);
});

test('reprend mot pour mot le bandeau provisoire et la mention anglaise', () => {
  expect(fr.provisoire).toBe("Document provisoire. Ce texte n'a pas encore été validé par un juriste.");
  expect(en.traduction).toBe('English translation for information only. The French version prevails.');
});

test.each([fr, en])('accorde le nombre d’articles', (textes) => {
  expect(textes.compte(1)).toBe('1 article');
  expect(textes.compte(5)).toBe('5 articles');
  expect(textes.version('0.1')).toBe('version 0.1');
});
