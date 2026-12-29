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

test('les tournois joués s’accordent à 1 et à 2 (fr, en)', () => {
  expect([fr.tournoisJoues('1', 1), fr.tournoisJoues('2', 2)]).toEqual([
    '1\u00a0tournoi joué',
    '2\u00a0tournois joués',
  ]);
  expect([en.tournoisJoues('1', 1), en.tournoisJoues('2', 2)]).toEqual([
    '1\u00a0tournament played',
    '2\u00a0tournaments played',
  ]);
  expect([fr.tournois.nomTotal(1), fr.tournois.nomTotal(2)]).toEqual(['tournoi', 'tournois']);
  expect([en.tournois.nomTotal(1), en.tournois.nomTotal(2)]).toEqual(['tournament', 'tournaments']);
});

test('les textes de la page des tournois nomment le profil (fr, en)', () => {
  expect([fr.tournois.titre('Kpakpato'), en.tournois.titre('Kpakpato')]).toEqual([
    'Tournois de Kpakpato',
    'Kpakpato’s tournaments',
  ]);
  expect([fr.tournois.description('Kpakpato'), en.tournois.description('Kpakpato')]).toEqual([
    'Les tournois joués par Kpakpato.',
    'Tournaments played by Kpakpato.',
  ]);
  expect([fr.voirToutNom('Kpakpato'), en.voirToutNom('Kpakpato')]).toEqual([
    'Voir tout\u00a0: les tournois de Kpakpato',
    'View all: Kpakpato’s tournaments',
  ]);
});
