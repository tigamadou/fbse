// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test } from 'vitest';
import { SearchBox } from './SearchBox';

afterEach(cleanup);

const commun = { action: '/en/actualites', libelle: 'Search articles', bouton: 'Search' };
const champ = () => screen.getByRole<HTMLInputElement>('searchbox', { name: 'Search articles' });

test('formulaire GET vers action, champ q borné à 100, champs cachés repris', () => {
  render(<SearchBox {...commun} valeur="coupe" caches={{ categorie: 'competition' }} />);
  const formulaire = screen.getByRole<HTMLFormElement>('search');

  expect(formulaire.getAttribute('action')).toBe('/en/actualites');
  expect(formulaire.method).toBe('get');
  expect(champ().name).toBe('q');
  expect(champ().maxLength).toBe(100);
  expect(champ().value).toBe('coupe');
  expect([...new FormData(formulaire)]).toEqual([
    ['categorie', 'competition'],
    ['q', 'coupe'],
  ]);
  expect(screen.getByRole('button', { name: 'Search' }).getAttribute('type')).toBe('submit');
});

test('sans champ caché ni valeur, seule la saisie part', () => {
  render(<SearchBox {...commun} />);

  expect([...new FormData(screen.getByRole<HTMLFormElement>('search'))]).toEqual([['q', '']]);
});

test.each([
  ['une valeur vide', ''],
  ['aucune valeur', undefined],
])('un changement de valeur remplace la saisie (%s), sans recréer le champ', (_nom, suivante) => {
  const { rerender } = render(<SearchBox {...commun} valeur="zzz" />);
  const avant = champ();
  fireEvent.change(avant, { target: { value: 'frappe' } });

  rerender(<SearchBox {...commun} valeur={suivante} />);

  expect(champ().value).toBe('');
  expect(champ()).toBe(avant);
});

test('une valeur retrouvée revient dans le champ', () => {
  const { rerender } = render(<SearchBox {...commun} />);

  rerender(<SearchBox {...commun} valeur="zzz" />);

  expect(champ().value).toBe('zzz');
});

test('à valeur égale, la frappe en cours est gardée', () => {
  const { rerender } = render(<SearchBox {...commun} valeur="zzz" />);
  fireEvent.change(champ(), { target: { value: 'frappe' } });

  rerender(<SearchBox {...commun} valeur="zzz" caches={{ categorie: 'institution' }} />);

  expect(champ().value).toBe('frappe');
});

test('un paramètre à plusieurs valeurs a un champ caché par valeur, dans l’ordre', () => {
  render(<SearchBox {...commun} caches={{ jeu: ['a', 'b'], statut: 'termine' }} />);

  expect([...new FormData(screen.getByRole<HTMLFormElement>('search'))]).toEqual([
    ['jeu', 'a'],
    ['jeu', 'b'],
    ['statut', 'termine'],
    ['q', ''],
  ]);
});

test('une liste de valeurs vide ne laisse aucun champ caché', () => {
  render(<SearchBox {...commun} caches={{ jeu: [] }} />);

  expect([...new FormData(screen.getByRole<HTMLFormElement>('search'))]).toEqual([['q', '']]);
});
