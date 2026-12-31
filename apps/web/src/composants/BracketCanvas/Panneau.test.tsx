// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { joueur, match, type MatchDetaille } from '@/app/[langue]/(demo)/demo/composants/c-bracket-match/donnees';
import en from '@/i18n/dictionnaires/bracket.en';
import fr from '@/i18n/dictionnaires/bracket.fr';
import { Panneau } from './Panneau';

afterEach(cleanup);

const onFermer = vi.fn();
const rendre = (m: MatchDetaille, langue: 'fr' | 'en' = 'fr') =>
  render(
    <Panneau
      match={m}
      langue={langue}
      textes={langue === 'fr' ? fr.panneau : en.panneau}
      adresse={`/tournois/otk/matchs/${m.numero}`}
      onFermer={onFermer}
    />,
  );
const panneau = () => screen.getByRole('complementary');
const texte = () => panneau().textContent!;
const liens = () => Array.from(panneau().querySelectorAll('a'), (a) => a.getAttribute('href'));
const lignes = (bloc: string) => Array.from(panneau().querySelectorAll(bloc), (l) => l.textContent);

const manche = (ordre: number, personnages: [string, string] = ['Jin', 'Kazuya']) => ({
  ordre,
  score: [3, 2] as [number, number],
  personnages,
  vainqueur: 'a' as const,
});
const complet = match({
  numero: 29,
  tableau: 'perdants',
  tour: 6,
  tours: 6,
  manches: 5,
  horaire: '2026-10-10T16:45:00Z',
  poste: 'Poste 2',
  detail: [manche(1), manche(2, ['Jin', ''])],
});

test('en-tête, camps, manches, informations et lien vers la fiche', () => {
  rendre(complet);

  const titre = screen.getByRole('heading', { name: 'Finale perdants' });
  expect(document.activeElement).toBe(titre);
  expect(panneau().getAttribute('aria-labelledby')).toBe(titre.id);
  expect(texte()).toContain('M29 · BO5');
  expect(texte()).toContain('Terminé');
  expect(texte()).toContain('Tête de série 8');
  expect(lignes('.c-bracket-canvas__score')).toEqual(['2', '1']);
  expect(lignes('tbody tr')).toEqual(['Manche 1Jin / Kazuya32', 'Manche 2Jin / –32']);
  expect(lignes('.c-bracket-canvas__infos div')).toEqual([
    'Heuresam. 10 oct. 2026 · 17\u00a0h\u00a045',
    'PostePoste 2',
    'FormatÉlimination double · BO5',
  ]);
  expect(screen.getByRole('link', { name: 'Fiche match complète' }).getAttribute('href')).toBe(
    '/tournois/otk/matchs/29',
  );
  expect(liens()).toContain('/joueurs/kpakpato');
});

test('vainqueur écrit, à côté du seul gagnant', () => {
  rendre(complet);

  const camps = Array.from(panneau().querySelectorAll('.c-bracket-canvas__camp'));
  expect(camps.map((c) => c.textContent!.includes('Vainqueur'))).toEqual([true, false]);
  expect(camps[0]!.className).toContain('is-winner');
});

test('en anglais : liens localisés, image différée et décorative, team', () => {
  const image = { adresse: '/a.jpg', largeur: 80, hauteur: 80, declinaisons: [], partage: '/a.jpg' };
  rendre(match({ a: joueur('Cotonou Kings', null, { genre: 'team', image }) }), 'en');

  expect(liens()).toEqual(['/en/teams/cotonou-kings', '/en/joueurs/ayaba', '/tournois/otk/matchs/9']);
  const photo = panneau().querySelector('img')!;
  expect([photo.getAttribute('alt'), photo.getAttribute('loading')]).toEqual(['', 'lazy']);
  expect(texte()).toContain('Seed 8');
  expect(texte()).toContain('Winner');
});

test.each([
  ['fr', 'Joueur non affiché'],
  ['en', 'Player not shown'],
] as const)('masqué : mention seule, ni lien, ni image, ni tête de série (%s)', (langue, mention) => {
  rendre(
    match({ a: { genre: 'masque' }, b: { genre: 'masque' }, detail: [manche(1)], forfait: '', vainqueur: 'a' }),
    langue,
  );

  expect(lignes('.c-bracket-canvas__nom')).toEqual([mention, mention]);
  expect(liens()).toEqual(['/tournois/otk/matchs/9']);
  expect(panneau().querySelector('img')).toBeNull();
  expect(texte()).not.toMatch(/Tête de série|Seed/);
});

test('colonne personnages absente si toutes vides', () => {
  rendre(match({ detail: [manche(1, ['', ''])] }));

  expect(lignes('thead th')).toEqual(['Manche', 'Kpakpato', 'Ayaba']);
  expect(lignes('tbody tr')).toEqual(['Manche 132']);
});

test('sans manche, sans heure, sans poste', () => {
  rendre(match({}));

  expect(panneau().querySelector('table')).toBeNull();
  expect(lignes('.c-bracket-canvas__infos div')).toEqual(['FormatÉlimination double · BO3']);
});

test('en direct : statut écrit et manche en cours', () => {
  rendre(
    match({
      etat: 'en-direct',
      vainqueur: null,
      detail: [{ ordre: 1, score: null, personnages: ['', ''], vainqueur: null }],
    }),
  );

  expect(texte()).toContain('En direct');
  expect(panneau().querySelector('.c-bracket-canvas__statut')!.className).toContain('is-direct');
  expect(lignes('tbody tr')).toEqual(['Manche 1, en cours––']);
});

test('en anglais, la manche en cours', () => {
  const detail = [{ ordre: 2, score: null, personnages: ['', ''] as [string, string], vainqueur: null }];
  rendre(match({ etat: 'en-direct', vainqueur: null, detail }), 'en');

  expect(lignes('tbody tr')).toEqual(['Game 2, in progress––']);
});

test.each([
  ['b', 'Forfait de Ayaba'],
  ['a', 'Forfait de Kpakpato'],
  ['double', 'Double forfait'],
] as const)('forfait %s écrit', (forfait, mention) => {
  rendre(match({ forfait, score: null, vainqueur: null }));

  expect(texte()).toContain(mention);
});

test('en attente : « Vainqueur de M12 », sans score ni lien', () => {
  rendre(
    match({
      etat: 'a-venir',
      a: { genre: 'attente', issue: 'vainqueur', match: 12 },
      b: { genre: 'attente', issue: null, match: null },
      score: null,
      vainqueur: null,
    }),
  );

  expect(lignes('.c-bracket-canvas__nom')).toEqual(['Vainqueur de M12', 'À déterminer']);
  expect(lignes('.c-bracket-canvas__score')).toEqual([]);
  expect(texte()).toContain('À venir');
});

test('annulé', () => {
  rendre(match({ etat: 'annule', score: null, vainqueur: null }));

  expect(texte()).toContain('Annulé');
});

test('Échap et « Fermer le panneau » ferment', () => {
  onFermer.mockClear();
  rendre(complet);

  fireEvent.keyDown(panneau(), { key: 'a' });
  expect(onFermer).not.toHaveBeenCalled();
  fireEvent.keyDown(panneau(), { key: 'Escape' });
  fireEvent.click(screen.getByRole('button', { name: 'Fermer le panneau' }));
  expect(onFermer).toHaveBeenCalledTimes(2);
});

test('une manche sans personnages parmi d’autres : un seul tiret', () => {
  rendre(match({ detail: [manche(1), manche(2, ['', ''])] }));

  expect(lignes('tbody tr')).toEqual(['Manche 1Jin / Kazuya32', 'Manche 2–32']);
});

test('le vainqueur « b » seul est en gras et écrit', () => {
  rendre(match({ vainqueur: 'b' }));

  const camps = Array.from(panneau().querySelectorAll('.c-bracket-canvas__camp'));
  expect(camps.map((c) => c.textContent!.includes('Vainqueur'))).toEqual([false, true]);
  expect(camps.map((c) => c.classList.contains('is-winner'))).toEqual([false, true]);
});

test('dans les manches, la cellule du seul gagnant de chacune est marquée', () => {
  rendre(
    match({
      detail: [
        { ...manche(1), vainqueur: 'a' },
        { ...manche(2), vainqueur: 'b' },
        { ...manche(3), vainqueur: null },
      ],
    }),
  );

  const marques = Array.from(panneau().querySelectorAll('tbody tr'), (ligne) =>
    Array.from(ligne.querySelectorAll('td'))
      .slice(-2)
      .map((cellule) => cellule.classList.contains('is-winner')),
  );
  expect(marques).toEqual([
    [true, false],
    [false, true],
    [false, false],
  ]);
});

test('en anglais : statut, informations, fiche et fermeture', () => {
  rendre(match({ etat: 'en-direct', vainqueur: null, horaire: '2026-10-10T16:45:00Z', poste: 'Poste 2' }), 'en');

  expect(panneau().querySelector('.c-bracket-canvas__statut')!.textContent).toBe('Live');
  expect(lignes('.c-bracket-canvas__infos dt')).toEqual(['Time', 'Station', 'Format']);
  expect(screen.getByRole('link', { name: 'Full match sheet' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Close panel' })).toBeTruthy();
});
