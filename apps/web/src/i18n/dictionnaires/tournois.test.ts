import { expect, test } from 'vitest';
import en from './tournois.en';
import fr from './tournois.fr';

const cles = (objet: object, prefixe = ''): string[] =>
  Object.entries(objet).flatMap(([cle, valeur]) =>
    typeof valeur === 'object' ? cles(valeur as object, `${prefixe}${cle}.`) : [`${prefixe}${cle}`],
  );

/** Toutes les chaînes d'un dictionnaire, phrases à paramètre comprises. */
const chaines = (objet: object): string[] =>
  Object.values(objet).flatMap((valeur: unknown) => {
    if (typeof valeur === 'string') return [valeur];
    if (typeof valeur === 'function') return [(valeur as (...a: unknown[]) => string)('2', 2)];
    return chaines(valeur as object);
  });

test('le dictionnaire tournois a les mêmes clés en fr et en en', () => {
  expect(cles(en)).toEqual(cles(fr));
});

test.each([
  [0, 'tournoi', 'inscrit', 'place'],
  [1, 'tournoi', 'inscrit', 'place'],
  [2, 'tournois', 'inscrits', 'places'],
])('accorde en français, à %i', (n, tournoi, inscrit, place) => {
  expect(fr.total(String(n), n)).toBe(`${n}\u00a0${tournoi}`);
  expect(fr.nomTotal(n)).toBe(tournoi);
  expect(fr.ligne.inscrits(String(n), n)).toBe(`${n}\u00a0${inscrit}`);
  expect(fr.ligne.places(String(n), n)).toBe(`${n}\u00a0${place}`);
});

test.each([
  [0, 'tournaments', 'spots'],
  [1, 'tournament', 'spot'],
  [2, 'tournaments', 'spots'],
])('accorde en anglais, à %i', (n, tournoi, place) => {
  expect(en.total(String(n), n)).toBe(`${n}\u00a0${tournoi}`);
  expect(en.nomTotal(n)).toBe(tournoi);
  expect(en.ligne.inscrits(String(n), n)).toBe(`${n}\u00a0registered`);
  expect(en.ligne.places(String(n), n)).toBe(`${n}\u00a0${place}`);
});

test('écrit les phrases à paramètre', () => {
  expect([fr.ligne.autres(2), en.ligne.autres(2)]).toEqual(['+\u00a02', '+\u00a02']);
  expect([fr.ligne.au('12 oct.'), en.ligne.au('12 Oct')]).toEqual(['au 12 oct.', 'to 12 Oct']);
  expect([fr.ligne.teamsDe(5), en.ligne.teamsDe(5)]).toEqual(['Teams de 5', 'Teams of 5']);
  expect([fr.ligne.surPlaces('96', '128'), en.ligne.surPlaces('96', '128')]).toEqual([
    '96\u00a0/\u00a0128\u00a0inscrits',
    '96\u00a0/\u00a0128\u00a0registered',
  ]);
  expect([fr.ligne.ouverture('20 oct.'), en.ligne.ouverture('20 Oct')]).toEqual([
    'ouverture le 20 oct.',
    'opens 20 Oct',
  ]);
  expect(fr.aucunPour('x')).toBe('Aucun tournoi trouvé pour «\u00a0x\u00a0»');
  expect(en.aucunPour('x')).toBe('No tournament found for “x”');
});

test.each([
  ['fr', fr],
  ['en', en],
])('les choix suivent les valeurs du contrat, en %s', (_langue, textes) => {
  expect(Object.keys(textes.labels)).toEqual(['officiel', 'homologue', 'communautaire']);
  expect(Object.keys(textes.categories)).toEqual(['open', 'feminin', 'jeunes', 'veterans']);
  expect(Object.keys(textes.periodes)).toEqual(['30-jours', '3-mois', 'saison']);
  expect(Object.keys(textes.tri)).toEqual(['date', 'participants', 'nom']);
});

test('« Inscriptions ouvertes » n’est écrit nulle part', () => {
  expect(chaines(fr).filter((texte) => /inscriptions ouvertes/i.test(texte))).toEqual([]);
  expect(chaines(en).filter((texte) => /registration(s)? (is |are )?open/i.test(texte))).toEqual([]);
});

test('rien à venir se distingue d’aucun résultat', () => {
  expect(fr.aVenirVide).toEqual({
    titre: 'Aucun tournoi en cours ni à venir',
    explication: 'Les tournois terminés restent consultables.',
    action: 'Voir les tournois terminés',
  });
  expect(en.aVenirVide).toEqual({
    titre: 'No ongoing or upcoming tournament',
    explication: 'Finished tournaments are still available.',
    action: 'See finished tournaments',
  });
});
