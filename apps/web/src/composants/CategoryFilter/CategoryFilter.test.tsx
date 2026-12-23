import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import { CategoryFilter } from './CategoryFilter';

const FILTRES = [
  { libelle: 'Toutes', href: '/actualites', actif: false },
  { libelle: 'Compétition', href: '/actualites?categorie=competition', actif: true },
  { libelle: 'Institution', href: '/actualites?categorie=institution', actif: false },
];
const html = renderToStaticMarkup(<CategoryFilter libelle="Catégories" filtres={FILTRES} />);
const liens = [...html.matchAll(/<a ([^>]*)>(.*?)<\/a>/g)];

test('un lien par filtre, dans l’ordre, dans une nav nommée', () => {
  expect(html).toMatch(/^<nav class="c-category-filter" aria-label="Catégories"><ul role="list"/);
  expect(liens.map(([, attributs]) => /href="([^"]*)"/.exec(attributs!)![1])).toEqual(FILTRES.map(({ href }) => href));
  expect(liens.map(([, , contenu]) => contenu!.replace(/<[^>]*>/g, ''))).toEqual([
    'Toutes',
    'Compétition',
    'Institution',
  ]);
});

test('seul le filtre actif porte aria-current', () => {
  expect(liens.map(([, attributs]) => /aria-current="([^"]*)"/.exec(attributs!)?.[1])).toEqual([
    undefined,
    'true',
    undefined,
  ]);
});
