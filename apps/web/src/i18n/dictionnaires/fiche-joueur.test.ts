import { expect, test } from 'vitest';
import en from './fiche-joueur.en';
import fr from './fiche-joueur.fr';

const cles = (objet: object, prefixe = ''): string[] =>
  Object.entries(objet).flatMap(([cle, valeur]) =>
    typeof valeur === 'object' ? cles(valeur as object, `${prefixe}${cle}.`) : [`${prefixe}${cle}`],
  );

test('mêmes clés en fr et en en, à toute profondeur', () => {
  expect(cles(en)).toEqual(cles(fr));
});

test('« dans la base depuis » (fr, en)', () => {
  expect(fr.depuisBase('mars 2025')).toBe('Dans la base depuis mars 2025');
  expect(en.depuisBase('Mar 2025')).toBe('In the database since Mar 2025');
});

test('la description nomme le joueur quand son nom est publié, et sinon ne change pas', () => {
  expect(fr.description('Kpakpato', 'Rodrigue Ahouansou')).toBe(
    'Profil de Kpakpato (Rodrigue Ahouansou) à la Fédération Béninoise des Sports Électroniques.',
  );
  expect(en.description('Kpakpato', 'Rodrigue Ahouansou')).toBe(
    'Profile of Kpakpato (Rodrigue Ahouansou) at the Benin Esports Federation.',
  );
  expect(fr.description('Kpakpato', null)).toBe(
    'Profil de Kpakpato à la Fédération Béninoise des Sports Électroniques.',
  );
  expect(en.description('Kpakpato', null)).toBe('Profile of Kpakpato at the Benin Esports Federation.');
});
