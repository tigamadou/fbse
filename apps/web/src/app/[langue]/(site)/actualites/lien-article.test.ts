import { afterEach, expect, test } from 'vitest';
import { PAGES } from '@/config/navigation';
import { adresseArticle } from './lien-article';

afterEach(() => {
  PAGES.actualites.disponible = true;
});

test.each([
  ['fr', '/actualites/x'],
  ['en', '/en/actualites/x'],
] as const)('adresse de la fiche (%s)', (langue, adresse) => {
  expect(adresseArticle(langue, 'x')).toBe(adresse);
});

test('aucune adresse si les actualités ne sont pas disponibles', () => {
  PAGES.actualites.disponible = false;

  expect(adresseArticle('fr', 'x')).toBeUndefined();
});
