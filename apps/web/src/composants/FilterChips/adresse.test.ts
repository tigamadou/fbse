import { expect, test } from 'vitest';
import { adresseAvec, premiere } from './adresse';

test('adresseAvec conserve les paramètres non modifiés et les valeurs répétées', () => {
  const parametres = { jeu: ['tekken-8', 'fc27'], vue: 'liste', page: '3' };

  expect(adresseAvec('/joueurs', parametres, { page: '2' })).toBe('/joueurs?jeu=tekken-8&jeu=fc27&vue=liste&page=2');
  expect(adresseAvec('/joueurs', parametres)).toBe('/joueurs?jeu=tekken-8&jeu=fc27&vue=liste&page=3');
  expect(adresseAvec('/joueurs', { vue: 'liste' }, { jeu: ['a', 'b'] })).toBe('/joueurs?vue=liste&jeu=a&jeu=b');
});

test('adresseAvec supprime avec null et ne laisse pas de « ? » seul', () => {
  expect(adresseAvec('/joueurs', { page: '2', vue: 'liste' }, { page: null })).toBe('/joueurs?vue=liste');
  expect(adresseAvec('/joueurs', { page: '2' }, { page: null })).toBe('/joueurs');
  expect(adresseAvec('/joueurs', { jeu: undefined })).toBe('/joueurs');
});

test('adresseAvec encode « & », « = » et les accents', () => {
  const adresse = adresseAvec('/joueurs', { equipe: 'A&B=C' }, { departement: 'Ouémé' });
  const relue = new URL(adresse, 'https://fbse.bj').searchParams;

  expect(relue.get('equipe')).toBe('A&B=C');
  expect(relue.get('departement')).toBe('Ouémé');
  expect([...relue.keys()]).toEqual(['equipe', 'departement']);
});

test("premiere rend la première valeur d'un paramètre répété et undefined s'il manque", () => {
  expect(premiere({ jeu: ['tekken-8', 'fc27'] }, 'jeu')).toBe('tekken-8');
  expect(premiere({ jeu: 'fc27' }, 'jeu')).toBe('fc27');
  expect(premiere({}, 'jeu')).toBeUndefined();
});
