import { expect, test } from 'vitest';
import type { Bloc, Categorie, Segment } from './contenus';
import type { Image } from './images';

const image: Image = { adresse: '/a.webp', largeur: 1200, hauteur: 675, partage: '/a.jpg', declinaisons: [] };
const texte: Segment[] = [{ texte: 'a', gras: true, italique: true, lien: '/jeux' }];

// Un objet par type de bloc : « make typecheck » échoue si une forme s'écarte du contrat
const BLOCS = [
  { type: 'paragraphe', texte } satisfies Bloc,
  { type: 'intertitre', niveau: 2, texte: 'a' } satisfies Bloc,
  { type: 'citation', texte, auteur: 'a' } satisfies Bloc,
  { type: 'liste', numerotee: false, elements: [texte] } satisfies Bloc,
  { type: 'tableau', colonnes: [{ titre: 'a', alignement: 'droite' }], lignes: [['1']] } satisfies Bloc,
  { type: 'image', image, description: 'a', legende: 'b', credit: 'c' } satisfies Bloc,
];

test('les six types de bloc du contrat', () => {
  expect(BLOCS.map((bloc) => bloc.type)).toEqual(['paragraphe', 'intertitre', 'citation', 'liste', 'tableau', 'image']);
});

test('les valeurs hors contrat sont des erreurs de type', () => {
  const refus: unknown[] = [
    // @ts-expect-error : type de bloc inconnu
    { type: 'video' } satisfies Bloc,
    // @ts-expect-error : un intertitre est de niveau 2 ou 3
    { type: 'intertitre', niveau: 4, texte: 'a' } satisfies Bloc,
    // @ts-expect-error : alignement inconnu
    { type: 'tableau', colonnes: [{ titre: 'a', alignement: 'centre' }], lignes: [] } satisfies Bloc,
    // @ts-expect-error : catégorie inconnue
    'competitions' satisfies Categorie,
  ];

  expect(refus).toHaveLength(4);
});
