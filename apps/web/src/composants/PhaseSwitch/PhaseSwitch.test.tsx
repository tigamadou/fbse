import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test, vi } from 'vitest';
import type { Bracket } from '@/api/bracket';
import { bracket } from '@/app/[langue]/(demo)/demo/composants/c-bracket-match/donnees';
import { PhaseSwitch } from './PhaseSwitch';

const JEUX = [
  { slug: 'tekken-8', nom: 'Tekken 8', code: 'T8' },
  { slug: 'fc-26', nom: 'FC 26', code: 'FC' },
];
const PHASES: Bracket['phases'] = [
  { ordre: 1, format: 'poules', manches: 3, finie: true },
  { ordre: 2, format: 'poules', manches: 3, finie: false },
  { ordre: 3, format: 'double', manches: 3, finie: false },
];

const adresse = (jeu: string, phase: number) => `?jeu=${jeu}&phase=${phase}`;
const rendre = (partiel: Partial<Bracket>, langue: 'fr' | 'en' = 'fr', versAdresse = adresse) =>
  renderToStaticMarkup(<PhaseSwitch bracket={bracket(partiel)} langue={langue} adresse={versAdresse} />);

const liens = (html: string) => [...html.matchAll(/<a [^>]*>([^<]*)<\/a>/g)].map(([, texte]) => texte);

test('un jeu et une phase : rien', () => {
  expect(rendre({})).toBe('');
});

test('les jeux mènent à leur phase par défaut, le choisi signalé', () => {
  const versAdresse = vi.fn(adresse);
  const html = rendre({ jeux: JEUX, jeu: 'fc-26' }, 'fr', versAdresse);

  expect(liens(html)).toEqual(['Tekken 8', 'FC 26']);
  expect(versAdresse.mock.calls).toEqual([
    ['tekken-8', 0],
    ['fc-26', 0],
  ]);
  expect(html).toContain('aria-label="Jeux"');
  expect(html).not.toContain('aria-label="Phases"');
  expect(html).toContain('aria-current="true" href="?jeu=fc-26&amp;phase=0">FC 26</a>');
  expect(html.match(/aria-current/g)).toHaveLength(1);
});

test('les phases de même format sont numérotées', () => {
  const versAdresse = vi.fn(adresse);
  const html = rendre({ phases: PHASES, phase: 2 }, 'fr', versAdresse);

  expect(liens(html)).toEqual(['Poules 1', 'Poules 2', 'Élimination double']);
  expect(versAdresse.mock.calls).toEqual([
    ['tekken-8', 1],
    ['tekken-8', 2],
    ['tekken-8', 3],
  ]);
  expect(html).toContain('aria-label="Phases"');
  expect(html).not.toContain('aria-label="Jeux"');
  expect(html).toContain('aria-current="true" href="?jeu=tekken-8&amp;phase=2">Poules 2</a>');
});

test('jeux et phases ensemble, en anglais', () => {
  const html = rendre({ jeux: JEUX, phases: PHASES }, 'en');

  expect(liens(html)).toEqual(['Tekken 8', 'FC 26', 'Groups 1', 'Groups 2', 'Double elimination']);
  expect(html).toContain('aria-label="Games"');
  expect(html).toContain('aria-label="Stages"');
});
