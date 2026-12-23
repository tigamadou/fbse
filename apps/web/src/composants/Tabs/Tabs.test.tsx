import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import { Tabs } from './Tabs';

const ONGLETS = [
  { cle: 'presentation', libelle: 'Présentation', adresse: '/t?onglet=presentation' },
  { cle: 'participants', libelle: 'Participants', adresse: '/t?onglet=participants', compteur: '112' },
];

const rendre = (courant: string) =>
  renderToStaticMarkup(<Tabs libelle="Sections du tournoi" onglets={ONGLETS} courant={courant} />);

test('chaque onglet est un lien vers son adresse', () => {
  const html = rendre('presentation');

  expect(html).toMatch(/^<nav class="c-tabs" aria-label="Sections du tournoi">/);
  expect(html.match(/<a /g)).toHaveLength(2);
  expect(html).toContain('href="/t?onglet=presentation"');
  expect(html).toContain('href="/t?onglet=participants"');
});

test("seul l'onglet courant porte aria-current", () => {
  const html = rendre('participants');

  expect(html.match(/aria-current/g)).toHaveLength(1);
  expect(html).toContain('<a class="c-tabs__onglet is-actif" href="/t?onglet=participants" aria-current="page">');
});

test("le compteur n'est rendu que s'il est fourni", () => {
  const html = rendre('presentation');

  expect(html.match(/c-tabs__compteur/g)).toHaveLength(1);
  expect(html).toContain('<span class="c-tabs__compteur">112</span>');
});
