// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { Bracket } from '@/api/bracket';
import { joueur } from '@/app/[langue]/(demo)/demo/composants/c-bracket-match/donnees';
import { BracketCanvas } from './BracketCanvas';
import { avec, doubleElimination, eliminationSimple } from './fabrique';

let servi: Bracket;
const demander = vi.fn(async () => new Response(JSON.stringify(servi), { headers: { ETag: '"v"' } }));

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('fetch', demander);
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  demander.mockClear();
});

const direct = avec(doubleElimination(13), { 9: { etat: 'en-direct', vainqueur: null, score: [1, 0] } });
const rendre = (initial: Bracket | null = direct, source = '/api/bracket') =>
  render(<BracketCanvas initial={initial} langue="fr" source={source} base="/tournois/otk" />);
const relire = (donnees: Bracket) => {
  servi = donnees;
  return act(() => vi.advanceTimersByTimeAsync(30_000));
};
const bouton = (numero: number) => document.querySelector<HTMLButtonElement>(`button[data-numero="${numero}"]`)!;
const ouvrir = (numero: number) => fireEvent.click(bouton(numero), { detail: 0 });
const panneau = () => screen.queryByRole('complementary');
const annonce = () => document.querySelector('[aria-live="polite"]')!.textContent;

test('tableau et panneau, sans vue tour par tour', () => {
  rendre();

  expect(document.querySelector('.c-bracket-rounds, .c-group-table')).toBeNull();
  expect(screen.getByRole('link', { name: 'Mode affichage' }).getAttribute('href')).toBe(
    '/tournois/otk/bracket/affichage?jeu=tekken-8',
  );
  expect(panneau()).toBeNull();
  ouvrir(9);
  expect(screen.getByRole('link', { name: 'Fiche match complète' }).getAttribute('href')).toBe(
    '/tournois/otk/matchs/9',
  );
});

test('Échap et « Fermer » rendent le focus au match', () => {
  rendre();

  fireEvent.keyDown(bouton(9), { key: 'Escape' });
  ouvrir(9);
  fireEvent.keyDown(bouton(9), { key: 'Escape' });
  expect(panneau()).toBeNull();
  expect(document.activeElement).toBe(bouton(9));

  ouvrir(10);
  fireEvent.keyDown(bouton(9), { key: 'a' });
  fireEvent.click(screen.getByRole('button', { name: 'Fermer le panneau' }));
  expect(panneau()).toBeNull();
  expect(document.activeElement).toBe(bouton(10));
});

test('un score reçu s’affiche sans recharger, et s’annonce', async () => {
  rendre();
  ouvrir(9);
  expect(annonce()).toBe('');

  await relire(avec(direct, { 9: { score: [2, 0] } }));
  expect(panneau()!.querySelector('.c-bracket-canvas__score')!.textContent).toBe('2');
  expect(annonce()).toContain('Kpakpato 2');
  expect(annonce()).toMatch(/^M9, /);

  // Des données sans changement de phrase gardent la dernière annonce
  await relire({ ...avec(direct, { 9: { score: [2, 0] } }), participants: 14 });
  expect(annonce()).toMatch(/^M9, /);
});

test('un joueur masqué à la mise à jour disparaît du panneau ouvert, des nœuds et de l’annonce', async () => {
  rendre();
  ouvrir(9);
  const nom = 'Kpakpato';
  expect(panneau()!.textContent).toContain(nom);

  await relire({
    ...direct,
    matchs: direct.matchs.map((m) => ({
      ...m,
      a: m.a.genre === 'joueur' && m.a.nom === nom ? { genre: 'masque' as const } : m.a,
      b: m.b.genre === 'joueur' && m.b.nom === nom ? { genre: 'masque' as const } : m.b,
    })),
  });

  expect(document.body.innerHTML).not.toContain(nom);
  expect(document.body.innerHTML).not.toContain('kpakpato');
  expect(panneau()!.textContent).toContain('Joueur non affiché');
});

test.each([
  ['disparu', { ...direct, matchs: direct.matchs.filter((m) => m.numero !== 9) }],
  ['devenu exempté', avec(direct, { 9: { etat: 'exempte' } })],
])('match %s : panneau fermé', async (_, donnees) => {
  rendre();
  ouvrir(9);

  await relire(donnees);
  expect(panneau()).toBeNull();
});

test('une autre phase ferme le panneau et n’annonce rien', async () => {
  rendre();
  ouvrir(3);

  await relire({ ...eliminationSimple(8), phase: 2 });
  expect(panneau()).toBeNull();
  expect(annonce()).toBe('');
});

test.each(['termine', 'annule'] as const)('tournoi %s : plus de demande', async (statut) => {
  rendre();

  await relire({ ...direct, tournoi: { ...direct.tournoi, statut } });
  await relire(direct);
  await relire(direct);
  expect(demander).toHaveBeenCalledTimes(1);
});

test('retard signalé, affichage gardé', async () => {
  rendre();
  demander.mockRejectedValueOnce(new TypeError('réseau'));

  await relire(direct);
  expect(document.querySelector('.c-bracket-canvas__retard')!.textContent).toBe('Mise à jour interrompue');
  expect(bouton(9)).toBeTruthy();
});

test('sans données au départ : un chargement, puis le tableau', async () => {
  rendre(null);

  expect(screen.getByRole('status').textContent).toBe('Chargement du bracket…');
  expect(document.body.textContent).not.toContain('Aucun match');
  await relire(direct);
  expect(bouton(9)).toBeTruthy();
});

test('sans données et hors réseau : le retard est dit', async () => {
  demander.mockRejectedValueOnce(new TypeError('réseau'));
  rendre(null);

  await relire(direct);
  expect(screen.getByRole('status').textContent).toBe('Mise à jour interrompue');
});

test('un bracket sans match le dit', () => {
  rendre({ ...direct, matchs: [] });

  expect(document.body.textContent).toContain('Aucun match pour le moment.');
});

test('une nouvelle source ne garde rien de l’ancienne', () => {
  const { rerender } = rendre();
  ouvrir(9);
  const autre = avec(doubleElimination(4), { 1: { a: joueur('Nouveau', 1) } });

  rerender(<BracketCanvas initial={{ ...autre, jeu: 'ea-fc' }} langue="fr" source="/api/b" base="/tournois/otk" />);
  expect(panneau()).toBeNull();
  expect(document.body.textContent).toContain('Nouveau');
  expect(annonce()).toBe('');
});

test('panneau ouvert, une mise à jour ne reprend pas le focus parti ailleurs', async () => {
  rendre();
  ouvrir(9);
  const ailleurs = screen.getByRole('button', { name: 'Ajuster' });
  act(() => ailleurs.focus());

  await relire(avec(direct, { 9: { score: [2, 0] } }));

  expect(panneau()!.querySelector('.c-bracket-canvas__score')!.textContent).toBe('2');
  expect(document.activeElement).toBe(ailleurs);
});

test('panneau ouvert, un autre match choisi prend le focus sur son titre', () => {
  rendre();
  ouvrir(9);
  act(() => bouton(10).focus());

  ouvrir(10);

  expect(panneau()!.textContent).toContain('M10 ·');
  expect(document.activeElement).toBe(panneau()!.querySelector('h2'));
});

test('« Plein écran » demande le tableau et son panneau', () => {
  const demander = vi.fn<(this: HTMLElement) => Promise<void>>(async () => {});
  Object.defineProperty(document, 'fullscreenEnabled', { configurable: true, value: true });
  HTMLElement.prototype.requestFullscreen = demander;
  rendre();
  ouvrir(9);

  fireEvent.click(screen.getByRole('button', { name: 'Plein écran' }));

  const element = demander.mock.contexts[0]!;
  expect(element.className).toBe('c-bracket-canvas');
  expect(element.contains(panneau())).toBe(true);
  delete (HTMLElement.prototype as Partial<HTMLElement>).requestFullscreen;
  Reflect.deleteProperty(document, 'fullscreenEnabled');
});

test('en anglais, sans données : le chargement', () => {
  render(<BracketCanvas initial={null} langue="en" source="/api/bracket" base="/en/tournois/otk" />);

  expect(screen.getByRole('status').textContent).toBe('Loading the bracket…');
});
