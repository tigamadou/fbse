// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { Bracket, LigneGroupe } from '@/api/bracket';
import { bracket, joueur, match } from '@/app/[langue]/(demo)/demo/composants/c-bracket-match/donnees';
import { avec, doubleElimination, eliminationSimple } from '../BracketCanvas/fabrique';
import { BracketDisplay } from './BracketDisplay';

let servi: Bracket;
const demander = vi.fn(async () => new Response(JSON.stringify(servi)));
let visibilite: DocumentVisibilityState;

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('fetch', demander);
  visibilite = 'visible';
  vi.spyOn(document, 'visibilityState', 'get').mockImplementation(() => visibilite);
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  demander.mockClear();
});

const aVenir = (donnees: Bracket): Bracket => ({
  ...donnees,
  matchs: donnees.matchs.map((m) => (m.etat === 'exempte' ? m : { ...m, etat: 'a-venir', vainqueur: null })),
});
const treize = avec(doubleElimination(13), {
  29: { etat: 'en-direct', vainqueur: null },
  30: { etat: 'a-venir', vainqueur: null, score: null },
});

const rendre = (initial: Bracket = treize, langue: 'fr' | 'en' = 'fr', lien = 'fbse.bj/b/otk3') =>
  render(
    <BracketDisplay initial={initial} langue={langue} source="/api/bracket" qr={<svg data-qr="" />} lien={lien} />,
  );
const attendre = (secondes: number) => act(() => vi.advanceTimersByTimeAsync(secondes * 1000));
const relire = (donnees: Bracket) => {
  servi = donnees;
  return attendre(30);
};
const racine = () => document.querySelector<HTMLElement>('.c-bracket-display')!;
const vedettes = () =>
  Array.from(
    document.querySelectorAll('.c-bracket-display__vedettes .c-bracket-match__entete > span:first-child'),
    (e) => e.textContent!.split(' ')[0],
  );
const compteur = () => document.querySelector('.c-bracket-display__compteur')?.textContent ?? null;
const touche = (key: string, cible: Element = document.body, options = {}) =>
  fireEvent.keyDown(cible, { key, ...options });
const direct = () => document.querySelector('.c-bracket-display__direct')?.textContent ?? null;

test('bandeau : nom, format, direct ; le match en direct en grand', () => {
  rendre();

  const titre = screen.getByRole('heading', { level: 1, name: 'Open National Tekken 8 — Étape 3' });
  expect(titre.getAttribute('lang')).toBe('fr');
  expect(racine().textContent).toContain('Élimination double');
  expect(direct()).toBe('En direct · Finale perdants');
  expect(vedettes()).toEqual(['M29']);
  expect(screen.getByText('Suivez le bracket sur votre téléphone')).toBeTruthy();
  expect(screen.getByText('fbse.bj/b/otk3')).toBeTruthy();
  expect(document.querySelector('[data-qr]')).not.toBeNull();
  expect(racine().querySelectorAll('a')).toHaveLength(0);
});

test('lien vide : aucun bloc QR', () => {
  rendre(treize, 'en', '');

  expect(document.querySelector('[data-qr]')).toBeNull();
  expect(document.querySelector('.c-bracket-display__acces')).toBeNull();
  expect(racine().textContent).not.toContain('Follow the bracket');
});

test('relais toutes les 15 s, en boucle', async () => {
  rendre(aVenir(doubleElimination(16)));
  const total = Number(compteur()!.split(' ').at(-1));

  expect(compteur()).toBe(`Écran 1 sur ${total}`);
  await attendre(15);
  expect(compteur()).toBe(`Écran 2 sur ${total}`);
  await attendre(15 * (total - 1));
  expect(compteur()).toBe(`Écran 1 sur ${total}`);
});

test('pause par Espace ou par le bouton, flèches pour changer d’écran', async () => {
  rendre(aVenir(doubleElimination(16)));

  touche(' ');
  await attendre(60);
  expect(compteur()).toContain('Écran 1 ');
  expect(screen.getByRole('button', { name: 'Reprendre' }).className).toContain('is-en-pause');
  touche('ArrowRight');
  expect(compteur()).toContain('Écran 2 ');
  touche('ArrowLeft');
  touche('ArrowLeft');
  expect(compteur()).not.toContain('Écran 1 ');
  fireEvent.click(screen.getByRole('button', { name: 'Reprendre' }));
  expect(screen.getByRole('button', { name: 'Pause' })).toBeTruthy();
});

test('touches laissées au navigateur : modificateur, bouton, tableau qui défile', () => {
  rendre(aVenir(doubleElimination(16)));
  const bouton = screen.getByRole('button', { name: 'Pause' });

  touche(' ', bouton);
  touche('ArrowRight', document.body, { ctrlKey: true });
  touche('a');
  const tableau = document.body.appendChild(document.createElement('div'));
  tableau.className = 'c-table';
  touche('ArrowRight', tableau);
  touche(' ', tableau);
  tableau.remove();
  expect(compteur()).toContain('Écran 1 ');
  expect(screen.getByRole('button', { name: 'Pause' })).toBeTruthy();
});

test('onglet caché : le relais attend', async () => {
  rendre(aVenir(doubleElimination(16)));

  visibilite = 'hidden';
  await attendre(60);
  expect(compteur()).toContain('Écran 1 ');
});

test('plus de deux directs : au relais', async () => {
  rendre(
    avec(aVenir(doubleElimination(16)), {
      1: { etat: 'en-direct' },
      2: { etat: 'en-direct' },
      3: { etat: 'en-direct' },
    }),
  );

  expect(vedettes()).toEqual(['M1', 'M2']);
  await attendre(15);
  expect(vedettes()).toEqual(['M3']);
});

test('sans direct : le prochain match, à l’heure puis au numéro', () => {
  const donnees = avec(aVenir(doubleElimination(8)), {
    4: { horaire: '2026-10-10T10:00:00Z' },
    3: { horaire: '2026-10-10T11:00:00Z' },
  });
  rendre(donnees);

  expect(vedettes()).toEqual(['M4']);
  expect(direct()).toBeNull();
});

test('sans horaire : le premier numéro à venir', () => {
  rendre(aVenir(doubleElimination(8)));

  expect(vedettes()).toEqual(['M1']);
});

test('tout fini : la finale', () => {
  rendre(avec(doubleElimination(13), { 31: { etat: 'annule' } }));

  expect(vedettes()).toEqual(['M30']);
  expect(compteur()).toBeNull();
});

test.each([
  ['fr', 'Joueur non affiché'],
  ['en', 'Player not shown'],
] as const)('masqué sans nom (%s)', async (langue, mention) => {
  rendre(treize, langue);
  expect(racine().textContent).toContain('Zangbéto');

  await relire({
    ...treize,
    matchs: treize.matchs.map((m) => ({
      ...m,
      a: m.a.genre === 'joueur' && m.a.nom === 'Zangbéto' ? { genre: 'masque' as const } : m.a,
      b: m.b.genre === 'joueur' && m.b.nom === 'Zangbéto' ? { genre: 'masque' as const } : m.b,
    })),
  });
  expect(racine().innerHTML).not.toContain('Zangbéto');
  expect(racine().textContent).toContain(mention);
});

test('retard signalé sans vider l’écran', async () => {
  rendre();
  demander.mockRejectedValueOnce(new TypeError('réseau'));

  await attendre(30);
  expect(document.querySelector('.c-bracket-display__retard')!.textContent).toBe('Mise à jour interrompue');
  expect(vedettes()).toEqual(['M29']);
});

test.each(['termine', 'annule'] as const)('tournoi %s : plus de demande', async (statut) => {
  rendre();

  await relire({ ...treize, tournoi: { ...treize.tournoi, statut } });
  await attendre(120);
  expect(demander).toHaveBeenCalledTimes(1);
});

const ligne: LigneGroupe = {
  rang: 1,
  camp: joueur('Kpakpato', 1),
  joues: 1,
  gagnes: 1,
  nuls: 0,
  perdus: 0,
  manches: [2, 0],
  points: 3,
  aleatoire: false,
};
const poules = bracket({
  phase: 2,
  phases: [{ ordre: 2, format: 'poules', manches: 3, finie: false }],
  matchs: [match({ tableau: 'poule', groupe: 1, format: 'poules', etat: 'a-venir', score: null, vainqueur: null })],
  groupes: [{ numero: 1, qualifies: 2, lignes: [ligne] }],
});

test('changement de phase suivi : les poules, sans lien', async () => {
  rendre(aVenir(doubleElimination(16)));
  touche('ArrowRight');

  await relire(poules);
  expect(screen.getByRole('table', { name: 'Poule 1' })).toBeTruthy();
  expect(racine().textContent).toContain('Poules');
  expect(racine().querySelectorAll('a')).toHaveLength(0);
  expect(compteur()).toBeNull();
});

test('simple avec petite finale et grande finale : chaque écran est titré', () => {
  const donnees = avec(aVenir(doubleElimination(4)), {});
  rendre(donnees);
  const titres = new Set<string>();
  const total = Number(compteur()!.split(' ').at(-1));
  for (let i = 0; i < total; i += 1) {
    titres.add(document.querySelector('.c-bracket-display__titre')!.textContent!);
    touche('ArrowRight');
  }

  expect([...titres]).toEqual(['Tableau des gagnants', 'Tableau des perdants', 'Grande finale']);
});

test('une élimination simple ne nomme pas de tableau des gagnants', () => {
  rendre({ ...treize, matchs: [match({ format: 'simple', etat: 'a-venir', tour: 1, tours: 1 })] });

  expect(document.querySelector('.c-bracket-display__titre')).toBeNull();
});

test('la petite finale a son titre', () => {
  rendre({
    ...treize,
    matchs: [match({ tableau: 'petite-finale', format: 'simple', etat: 'a-venir', tour: 1, tours: 1 })],
  });

  expect(document.querySelector('.c-bracket-display__titre')!.textContent).toBe('Match pour la 3e place');
});

test('sans match : le bandeau seul', () => {
  rendre(bracket({ phases: [] }));

  expect(racine().textContent).toContain('Aucun match pour le moment.');
});

test('flèche gauche : à l’écran précédent, et du premier au dernier', () => {
  rendre(aVenir(doubleElimination(16)));
  const total = Number(compteur()!.split(' ').at(-1));
  expect(total).toBeGreaterThan(2);

  touche('ArrowRight');
  expect(compteur()).toBe(`Écran 2 sur ${total}`);
  touche('ArrowLeft');
  expect(compteur()).toBe(`Écran 1 sur ${total}`);
  touche('ArrowLeft');
  expect(compteur()).toBe(`Écran ${total} sur ${total}`);
});

test('après « Reprendre », le relais repart au bout de 15 s', async () => {
  // La relecture à 30 s rend les mêmes données
  servi = aVenir(doubleElimination(16));
  rendre(servi);
  touche(' ');
  await attendre(40);
  fireEvent.click(screen.getByRole('button', { name: 'Reprendre' }));

  await attendre(14);
  expect(compteur()).toContain('Écran 1 ');
  await attendre(1);
  expect(compteur()).toContain('Écran 2 ');
});

test('une autre phase à plusieurs écrans repart au premier', async () => {
  const double = aVenir(doubleElimination(16));
  rendre(double);
  // En pause : seul le changement de phase peut ramener au premier écran
  touche(' ');
  const total = Number(compteur()!.split(' ').at(-1));
  expect(total).toBeGreaterThan(1);
  touche('ArrowRight');
  expect(compteur()).toBe(`Écran 2 sur ${total}`);

  await relire({ ...double, phase: 2, phases: [{ ordre: 2, format: 'double', manches: 3, finie: false }] });

  expect(compteur()).toBe(`Écran 1 sur ${total}`);
});

test('élimination simple entièrement jouée : la finale en grand', () => {
  rendre(eliminationSimple(8));

  expect(vedettes()).toEqual(['M7']);
});

test('en anglais : téléphone, écran, pause et titre du tableau', () => {
  rendre(aVenir(doubleElimination(16)), 'en');

  expect(screen.getByText('Follow the bracket on your phone')).toBeTruthy();
  expect(compteur()).toMatch(/^Screen 1 of \d+$/);
  expect(screen.getByRole('heading', { level: 2 }).textContent).toBe('Winners bracket');
  fireEvent.click(screen.getByRole('button', { name: 'Pause' }));
  expect(screen.getByRole('button', { name: 'Resume' })).toBeTruthy();
});
