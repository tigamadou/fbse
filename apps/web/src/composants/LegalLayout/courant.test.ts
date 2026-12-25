import { expect, test } from 'vitest';
import { articleCourant } from './courant';

// Écran de 900 px : le seuil est à 300 px
const ecran = { hauteur: 900, enBas: false };
const enBas = { hauteur: 900, enBas: true };
const positions = (...hauts: number[]) => hauts.map((haut, rang) => ({ cle: `a${rang + 1}`, haut }));

test.each([
  ['l’ancre visée, sous le seuil', positions(-200, 50, 250), ecran, 'a2', 'a2'],
  ['l’ancre visée, au bord du seuil', positions(0, 300), ecran, 'a2', 'a2'],
  ['l’ancre visée au-delà du seuil ne compte pas', positions(0, 301), ecran, 'a2', 'a1'],
  ['l’ancre visée déjà passée ne compte pas', positions(-1, 200), ecran, 'a1', 'a2'],
  ['en bas de page, l’ancre visée tant qu’elle est à l’écran', positions(-400, 500, 800), enBas, 'a2', 'a2'],
  ['en bas de page, l’ancre sortie de l’écran ne compte pas', positions(-400, 500), enBas, 'a1', 'a2'],
  ['en bas de page, le dernier', positions(-400, 500, 800), enBas, undefined, 'a3'],
  ['le dernier article passé sous le seuil', positions(-500, -20, 300, 301), ecran, undefined, 'a3'],
  ['aucun avant le premier article', positions(301, 800), ecran, undefined, undefined],
  ['une ancre inconnue est ignorée', positions(-20, 600), ecran, 'absent', 'a1'],
  ['deux articles courts sous le seuil, ancre sur le premier', positions(10, 200), ecran, 'a1', 'a1'],
  ['aucun article', [], enBas, 'a1', undefined],
] as const)('%s', (_cas, hauts, taille, vise, attendu) => {
  expect(articleCourant([...hauts], taille, vise)).toBe(attendu);
});
