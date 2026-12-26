import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test, vi } from 'vitest';
import type { Selection } from '@/api/selections';
import { composition, Effectif } from './Effectif';

type Joueur = Selection['effectif'][number];

const IMAGE = { adresse: '/media/j.webp', largeur: 480, hauteur: 480, partage: '/media/j.jpg', declinaisons: [] };
const joueur = (pseudo: string, autres: Partial<Joueur> = {}): Joueur => ({
  pseudo,
  nom: null,
  statut: 'titulaire',
  capitaine: false,
  selections: null,
  rang: null,
  image: null,
  joueur: null,
  ...autres,
});
const profil = (slug: string): string | undefined => `/joueurs/${slug}`;
const rendre = (effectif: Joueur[], langue: 'fr' | 'en' = 'fr', adresse = profil) =>
  renderToStaticMarkup(<Effectif effectif={effectif} langue={langue} adresse={adresse} />);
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

test.each([
  ['fr', 'Titulaire'],
  ['en', 'Starter'],
] as const)('le nom sous le pseudo, avant le rôle (%s)', (langue, statut) => {
  const [ligne] = lignes(rendre([joueur('Kpakpato', { nom: 'Rodrigue Ahouansou' })], langue));

  expect(textes(ligne!)).toEqual(['Kpakpato', 'Rodrigue Ahouansou', statut]);
  expect(ligne).toContain('<span class="p-selection__nom-joueur">Rodrigue Ahouansou</span>');
});

test('le nom reste hors du lien', () => {
  const [ligne] = lignes(rendre([joueur('Kpakpato', { nom: 'Rodrigue Ahouansou', joueur: 'kpakpato' })]));

  expect(ligne).toContain('href="/joueurs/kpakpato">Kpakpato</a></span><span class="p-selection__nom-joueur">');
});

test('sans nom : aucun emplacement', () => {
  expect(rendre([joueur('Zangbéto')])).toContain(
    '<p class="p-selection__identite"><span class="p-selection__pseudo">Zangbéto</span>' +
      '<span class="p-selection__role">Titulaire</span></p>',
  );
});

test('deux joueurs du même nom : chacun le sien', () => {
  const html = rendre([joueur('A', { nom: 'Prénom Nom' }), joueur('B', { nom: 'Prénom Nom' })]);

  expect(lignes(html).map(textes)).toEqual([
    ['A', 'Prénom Nom', 'Titulaire'],
    ['B', 'Prénom Nom', 'Titulaire'],
  ]);
});

test('zéro sélection est une valeur', () => {
  expect(rendre([joueur('Zangbéto', { selections: 0 })])).toContain(
    '<span class="p-selection__stats">0 sélection</span>',
  );
});

test('un slug et une adresse : le pseudo seul mène au profil', () => {
  const [ligne] = lignes(rendre([joueur('Zangbéto', { joueur: 'zangbeto', selections: 4 })]));

  expect(ligne).toContain(
    '<span class="p-selection__pseudo"><a class="p-selection__profil" href="/joueurs/zangbeto">Zangbéto</a></span>',
  );
  expect(ligne!.match(/<a /g)).toHaveLength(1);
});

test('sans slug : aucun lien, et l’adresse n’est pas demandée', () => {
  const adresse = vi.fn(profil);

  const html = rendre([joueur('Zangbéto')], 'fr', adresse);

  expect(html).toContain('<span class="p-selection__pseudo">Zangbéto</span>');
  expect(html).not.toContain('<a');
  expect(adresse).not.toHaveBeenCalled();
});

test('un slug sans page ouverte : aucun lien', () => {
  expect(rendre([joueur('Zangbéto', { joueur: 'zangbeto' })], 'fr', () => undefined)).not.toContain('<a');
});

test('deux pseudos identiques sans slug restent deux joueurs, sans lien', () => {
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
