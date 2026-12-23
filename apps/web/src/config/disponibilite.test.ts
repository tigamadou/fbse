import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { adresseDisponible } from './disponibilite';
import { type ClePage, PAGES } from './navigation';

const CLES: ClePage[] = ['jeux', 'bureau'];
const initial = CLES.map((cle) => PAGES[cle].disponible);
const declarer = (disponible: boolean) => CLES.forEach((cle) => (PAGES[cle].disponible = disponible));

// Le registre évolue au fil des lots : chaque test pose l'état qu'il suppose
afterEach(() => CLES.forEach((cle, rang) => (PAGES[cle].disponible = initial[rang]!)));

describe('adresseDisponible', () => {
  describe('page non déclarée', () => {
    beforeEach(() => declarer(false));

    test("une page non déclarée n'a pas d'adresse", () => {
      expect(adresseDisponible('jeux', 'fr')).toBeUndefined();
      expect(adresseDisponible('jeux', 'en', 'tekken-8')).toBeUndefined();
    });
  });

  describe('page déclarée', () => {
    beforeEach(() => declarer(true));

    test("une page déclarée a l'adresse de sa langue", () => {
      expect(adresseDisponible('jeux', 'fr')).toBe('/jeux');
      expect(adresseDisponible('jeux', 'en')).toBe('/en/jeux');
    });

    test("le slug s'ajoute au chemin", () => {
      expect(adresseDisponible('jeux', 'fr', 'tekken-8')).toBe('/jeux/tekken-8');
      expect(adresseDisponible('jeux', 'en', 'tekken-8')).toBe('/en/jeux/tekken-8');
    });

    test('un chemin à deux segments est repris du registre', () => {
      expect(adresseDisponible('bureau', 'fr')).toBe('/federation/bureau');
    });
  });
});
