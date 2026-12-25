import { expect, test } from 'vitest';
import en from './jeux.en';
import fr from './jeux.fr';

test('le titre de la liste n’annonce aucun nombre de jeux', () => {
  expect([fr.titre, en.titre]).toEqual(['Les jeux officiels', 'Official games']);
  for (const textes of [fr, en]) {
    expect(`${textes.titre} ${textes.introduction} ${textes.meta.description}`).not.toMatch(/\d|\bsix\b/i);
  }
});

test.each([fr, en])('ne laisse aucun texte vide', (textes) => {
  const feuilles = (valeur: unknown): string[] =>
    typeof valeur === 'string' ? [valeur] : Object.values(valeur as object).flatMap(feuilles);

  expect(feuilles(textes).filter((texte) => texte.trim() === '')).toEqual([]);
});
