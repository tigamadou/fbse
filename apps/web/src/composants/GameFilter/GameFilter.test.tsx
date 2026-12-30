import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import type { Parametres } from '../FilterChips/adresse';
import { GameFilter } from './GameFilter';

const jeux = [
  { slug: 'c', nom: 'Jeu C', code: 'JC' },
  { slug: 'a', nom: 'Jeu A', code: 'JA' },
  { slug: 'tekken-8', nom: 'Tekken 8', code: 'TK8' },
];

const rendre = (parametres: Parametres = {}, choisis: string[] = [], langue: 'fr' | 'en' = 'fr') =>
  renderToStaticMarkup(
    <GameFilter langue={langue} chemin="/tournois" parametres={parametres} jeux={jeux} choisis={choisis} />,
  ).replaceAll('&amp;', '&');

const liens = (html: string) => [...html.matchAll(/<a [^>]*>.*?<\/a>/g)].map(([a]) => a);
const lien = (html: string, nom: string) => liens(html).find((a) => a.includes(`>${nom}<`))!;
const adresse = (html: string, nom: string) => /href="([^"]*)"/.exec(lien(html, nom))![1];

test('sans jeu, ne rend rien', () => {
  expect(
    renderToStaticMarkup(<GameFilter langue="fr" chemin="/tournois" parametres={{}} jeux={[]} choisis={[]} />),
  ).toBe('');
});

test('une liste nommée de liens, dans l’ordre reçu, le code caché aux lecteurs d’écran', () => {
  const html = rendre();

  expect(html).toMatch(/^<ul role="list" class="c-game-filter" aria-label="Filtrer par jeu">/);
  expect(liens(html).map((a) => /c-game-filter__nom">([^<]*)</.exec(a)![1])).toEqual(['Jeu C', 'Jeu A', 'Tekken 8']);
  expect(lien(html, 'Tekken 8')).toContain('<span class="c-game-filter__code" aria-hidden="true">TK8</span>');
});

test('choisir un jeu garde le reste et retire la page', () => {
  expect(adresse(rendre({ q: 'x', page: '3' }), 'Tekken 8')).toBe('/tournois?q=x&jeu=tekken-8');
});

test('avec deux jeux choisis, chacun se retire seul et un troisième s’ajoute à la fin', () => {
  const html = rendre({ jeu: ['a', 'c'] }, ['a', 'c']);

  expect(adresse(html, 'Jeu A')).toBe('/tournois?jeu=c');
  expect(adresse(html, 'Tekken 8')).toBe('/tournois?jeu=a&jeu=c&jeu=tekken-8');
});

test('retirer le seul jeu laisse le chemin nu', () => {
  expect(adresse(rendre({ jeu: 'a' }, ['a']), 'Jeu A')).toBe('/tournois');
});

test('retirer un jeu répété retire toutes ses occurrences et garde le reste', () => {
  expect(adresse(rendre({ jeu: ['a', 'a', 'inconnu'] }, ['a']), 'Jeu A')).toBe('/tournois?jeu=inconnu');
});

test('un jeu déjà dans l’adresse sans être choisi n’y est pas répété', () => {
  expect(adresse(rendre({ jeu: ['a', 'c'] }), 'Jeu A')).toBe('/tournois?jeu=c&jeu=a');
});

test('seuls les jeux choisis sont marqués, et disent qu’un appui les retire', () => {
  const html = rendre({ jeu: 'a' }, ['a']);

  expect(lien(html, 'Jeu A')).toContain('class="c-game-filter__lien is-active"');
  expect(lien(html, 'Jeu A')).toContain('aria-current="true"');
  expect(lien(html, 'Jeu A')).toContain(' <span class="u-sr-only">(sélectionné, retirer)</span>');
  expect(lien(html, 'Jeu C')).toContain('class="c-game-filter__lien"');
  expect(html.match(/aria-current/g)).toHaveLength(1);
  expect(html.match(/u-sr-only/g)).toHaveLength(1);
});

test('en anglais, liens sous /en et textes anglais', () => {
  const html = rendre({ jeu: 'a' }, ['a'], 'en');

  expect(html).toContain('aria-label="Filter by game"');
  expect(html).toContain('(selected, remove)');
  expect(adresse(html, 'Jeu C')).toBe('/en/tournois?jeu=a&jeu=c');
});
