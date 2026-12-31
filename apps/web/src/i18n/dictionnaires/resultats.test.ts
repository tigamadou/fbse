import { expect, test } from 'vitest';
import en from './resultats.en';
import fr from './resultats.fr';

/** Tous les chemins d'un dictionnaire, à toute profondeur. */
const cles = (objet: object, prefixe = ''): string[] =>
  Object.entries(objet).flatMap(([cle, valeur]) =>
    valeur && typeof valeur === 'object' ? cles(valeur, `${prefixe}${cle}.`) : [`${prefixe}${cle}`],
  );

test('les mêmes clés en français et en anglais', () => {
  expect(cles(en)).toEqual(cles(fr));
});

test.each([
  [
    0,
    ['0 tournoi', '0 joueur', '0 team', '0 participant'],
    ['0 tournaments', '0 players', '0 teams', '0 participants'],
  ],
  [1, ['1 tournoi', '1 joueur', '1 team', '1 participant'], ['1 tournament', '1 player', '1 team', '1 participant']],
  [
    2,
    ['2 tournois', '2 joueurs', '2 teams', '2 participants'],
    ['2 tournaments', '2 players', '2 teams', '2 participants'],
  ],
])('les accords à %i', (n, francais, anglais) => {
  const ecrire = (textes: typeof fr) =>
    (['tournois', 'joueurs', 'teams', 'participants'] as const).map((cle) =>
      textes[cle](String(n), n).replace('\u00a0', ' '),
    );

  expect(ecrire(fr)).toEqual(francais);
  expect(ecrire(en)).toEqual(anglais);
});

test('les textes fixes', () => {
  expect([fr.masque, en.masque]).toEqual(['Joueur non affiché', 'Player not shown']);
  expect(fr.sansVainqueur).toBe('Pas de vainqueur\u00a0: les finalistes partagent la première place.');
  expect(en.sansVainqueur).toBe('No winner: the finalists share first place.');
  expect([fr.classement, en.classement]).toEqual(['Classement final', 'Final standings']);
  expect([fr.fil, en.fil]).toEqual(['Résultats des tournois', 'Tournament results']);
  expect([fr.autres(2), en.autres(2)]).toEqual(['+\u00a02', '+\u00a02']);
});
