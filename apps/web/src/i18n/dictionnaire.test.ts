import { expect, test } from 'vitest';
import { choisir } from './dictionnaire';
import communEn from './dictionnaires/commun.en';
import communFr from './dictionnaires/commun.fr';
import demoEn from './dictionnaires/demo.en';
import demoFr from './dictionnaires/demo.fr';

const fr = { titre: 'Bonjour', detail: { nom: 'Nom', compte: (n: number) => `${n} inscrits` } };
const en = { titre: 'Hello', detail: { nom: 'Name', compte: (n: number) => `${n} entrants` } };

test('rend le texte de la langue demandée', () => {
  expect(choisir('fr', { fr, en })).toBe(fr);
  expect(choisir('en', { fr, en }).detail.compte(2)).toBe('2 entrants');
});

test('une clé absente en anglais est une erreur de type', () => {
  // @ts-expect-error : « detail.compte » manque ; « make typecheck » échoue si le type cesse de protéger
  const textes = choisir('en', { fr, en: { titre: 'Hello', detail: { nom: 'Name' } } });

  expect(textes.titre).toBe('Hello');
});

const cles = (objet: object, prefixe = ''): string[] =>
  Object.entries(objet).flatMap(([cle, valeur]) =>
    typeof valeur === 'object' ? cles(valeur as object, `${prefixe}${cle}.`) : [`${prefixe}${cle}`],
  );

test.each([
  ['commun', communFr, communEn],
  ['demo', demoFr, demoEn],
])('le dictionnaire %s a les mêmes clés en fr et en en', (_nom, francais, anglais) => {
  expect(cles(anglais)).toEqual(cles(francais));
});
