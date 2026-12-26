import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import type { Selection } from '@/api/selections';
import { composition, Effectif } from './Effectif';

type Joueur = Selection['effectif'][number];

const IMAGE = { adresse: '/media/j.webp', largeur: 480, hauteur: 480, partage: '/media/j.jpg', declinaisons: [] };
const joueur = (pseudo: string, autres: Partial<Joueur> = {}): Joueur => ({
  pseudo,
  statut: 'titulaire',
  capitaine: false,
  selections: null,
  rang: null,
  image: null,
  joueur: null,
  ...autres,
});
const rendre = (effectif: Joueur[], langue: 'fr' | 'en' = 'fr') =>
  renderToStaticMarkup(<Effectif effectif={effectif} langue={langue} />);
const lignes = (html: string) => html.match(/<li .*?<\/li>/g)!;
const textes = (ligne: string) => ligne.split(/<[^>]+>/).filter(Boolean);

test('rôle, capitaine, nombre de sélections et rang, dans l’ordre reçu', () => {
  const html = rendre([
    joueur('Zangbéto', { capitaine: true, selections: 4, rang: 1, image: IMAGE }),
    joueur('Ayaba', { statut: 'remplacant', selections: 2 }),
    joueur('Sèna', { rang: 5 }),
  ]);

  expect(html).toMatch(/^<section class="p-selection__effectif"><h2 class="p-selection__intertitre">Effectif<\/h2>/);
  expect(html).toContain('<ul class="p-selection__joueurs" role="list">');
  expect(lignes(html).map(textes)).toEqual([
    ['Zangbéto', 'Titulaire · capitaine', '4 sélections · 1er national'],
    ['Ayaba', 'Remplaçant', '2 sélections'],
    ['Sèna', 'Titulaire', '5e national'],
  ]);
  expect(lignes(html)[0]).toMatch(
    /<span class="p-selection__avatar" aria-hidden="true"><img class="c-photo"[^>]*alt=""/,
  );
  expect(lignes(html)[1]).toContain('<span class="p-selection__avatar" aria-hidden="true"></span>');
});

test.each([
  ['fr', 'Remplaçant'],
  ['en', 'Substitute'],
] as const)('joueur sans information : pseudo et statut seuls (%s)', (langue, statut) => {
  const html = rendre([joueur('Zangbéto', { statut: 'remplacant' })], langue);
  const [ligne] = lignes(html);

  expect(textes(ligne!)).toEqual(['Zangbéto', statut]);
  expect(ligne).not.toContain('p-selection__stats');
  expect(ligne).not.toContain('<img');
  expect(ligne).not.toContain('data-');
  expect(ligne).not.toMatch(/—|\b0\b|capitaine|captain|sélection|\bcaps?\b|national/);
});

test('même HTML pour deux joueurs sans information, à côté d’un coéquipier complet', () => {
  const [, premier, second] = lignes(
    rendre([joueur('A', { capitaine: true, selections: 3, rang: 2, image: IMAGE }), joueur('B'), joueur('C')]),
  );

  expect(premier!.replace('>B<', '>C<')).toBe(second);
});

test('zéro sélection est une valeur', () => {
  expect(rendre([joueur('Zangbéto', { selections: 0 })])).toContain(
    '<span class="p-selection__stats">0 sélection</span>',
  );
});

test('aucun lien, et deux pseudos identiques restent deux joueurs', () => {
  const html = rendre([joueur('Sika'), joueur('Sika')]);

  expect(html).not.toContain('<a');
  expect(lignes(html)).toHaveLength(2);
});

test('effectif vide : rien', () => {
  expect(rendre([])).toBe('');
});

test('composition : titulaires et remplaçants, une part à zéro est omise', () => {
  const titulaires = ['A', 'B', 'C', 'D'].map((pseudo) => joueur(pseudo));
  const remplacant = joueur('E', { statut: 'remplacant' });

  expect(composition([...titulaires, remplacant], 'fr')).toBe('4 joueurs · 1 remplaçant');
  expect(composition([...titulaires, remplacant], 'en')).toBe('4 players · 1 substitute');
  expect(composition(titulaires, 'fr')).toBe('4 joueurs');
  expect(composition([remplacant], 'fr')).toBe('1 remplaçant');
  expect(composition([], 'fr')).toBe('');
});
