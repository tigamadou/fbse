// @vitest-environment jsdom
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import type { FicheTournoi } from '@/api/fiche-tournoi';
import type { Langue } from '@/i18n/langues';
import { aUnReglement, TournamentRules } from './TournamentRules';

type Reglement = FicheTournoi['reglement'];

const DOCUMENT = { format: 'PDF', taille: 240_000, langue_fichier: 'fr', adresse: '/reglement.pdf' } as const;
const reglement = (partiel: Partial<Reglement> = {}): Reglement => ({
  points: ['Premier point.', 'Second point.'],
  document: DOCUMENT,
  ...partiel,
});
const rendre = (r: Reglement, langue: Langue = 'fr', lang?: Langue) =>
  new DOMParser().parseFromString(
    renderToStaticMarkup(<TournamentRules reglement={r} langue={langue} lang={lang} />),
    'text/html',
  ).body;

test('ni point ni document : rien, et la page n’écrit pas le titre', () => {
  const vide = reglement({ points: [], document: null });

  expect(rendre(vide).innerHTML).toBe('');
  expect(aUnReglement(vide)).toBe(false);
});

test('les points seuls : une liste ordonnée, sans lien', () => {
  const r = reglement({ document: null });

  expect([...rendre(r).querySelectorAll('ol[role="list"] > li')].map((li) => li.textContent)).toEqual(r.points);
  expect(rendre(r).querySelector('a')).toBeNull();
  expect(aUnReglement(r)).toBe(true);
});

test('le document seul : un téléchargement, sans liste', () => {
  const r = reglement({ points: [] });
  const lien = rendre(r).querySelector('a')!;

  expect(rendre(r).querySelector('ol')).toBeNull();
  expect([lien.getAttribute('href'), lien.hasAttribute('download'), lien.getAttribute('hreflang')]).toEqual([
    '/reglement.pdf',
    true,
    'fr',
  ]);
  expect(lien.textContent).toBe('Règlement complet · PDF 240\u00a0Ko');
  expect(aUnReglement(r)).toBe(true);
});

test('les deux : les points puis le document', () => {
  expect([...rendre(reglement()).firstElementChild!.children].map((e) => e.tagName)).toEqual(['OL', 'A']);
});

test('dix points de 200 caractères sont tous écrits', () => {
  const points = Array.from({ length: 10 }, (_, i) => `${i}`.padEnd(200, 'x'));

  expect([...rendre(reglement({ points })).querySelectorAll('li')].map((li) => li.textContent)).toEqual(points);
});

test('en anglais : « KB », et la langue du fichier quand elle diffère', () => {
  expect(rendre(reglement(), 'en').querySelector('a')!.textContent).toBe('Full rules · PDF 240\u00a0KB · in French');
  expect(
    rendre(reglement({ document: { ...DOCUMENT, format: 'XLSX', langue_fichier: 'en' } }), 'en').querySelector('a')!
      .textContent,
  ).toBe('Full rules · XLSX 240\u00a0KB');
  expect(
    rendre(reglement({ document: { ...DOCUMENT, langue_fichier: 'en' } })).querySelector('a')!.textContent,
  ).toContain('en anglais');
});

test('la langue des textes servis se pose sur les points seuls', () => {
  const page = rendre(reglement(), 'en', 'fr');

  expect([...page.querySelectorAll('[lang]')].map((e) => e.tagName)).toEqual(['OL']);
  expect(rendre(reglement()).querySelector('[lang]')).toBeNull();
});
