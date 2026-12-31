import { describe, expect, test } from 'vitest';
import type { Camp, MatchServi } from './bracket';
import { nomCamp, nomTour, phraseMatch, titreTour } from './bracket-tours';

type Tour = Parameters<typeof nomTour>[0];

const tour = (partiel: Partial<Tour> = {}): Tour => ({
  format: 'simple',
  tableau: 'gagnants',
  tour: 1,
  tours: 1,
  journee: null,
  groupe: null,
  ...partiel,
});

const joueur = (nom: string): Camp => ({
  genre: 'joueur',
  slug: nom.toLowerCase(),
  nom,
  nom_civil: null,
  tag: '',
  image: null,
  tete: 1,
  departement: null,
  team: null,
});

const match = (partiel: Partial<MatchServi> = {}): MatchServi => ({
  numero: 12,
  tableau: 'gagnants',
  groupe: null,
  tour: 1,
  tours: 3,
  journee: null,
  position: 1,
  manches: 3,
  format: 'simple',
  horaire: null,
  poste: '',
  etat: 'termine',
  a: joueur('Kpakpato'),
  b: joueur('Ayaba'),
  score: [2, 1],
  vainqueur: 'a',
  forfait: '',
  corrige: false,
  suites: { vainqueur: null, perdant: null },
  ...partiel,
});

describe('noms des tours', () => {
  test.each([
    [0, 'Finale', 'Finale', 'Final', 'Final'],
    [1, 'Demi-finale', 'Demi-finales', 'Semi-final', 'Semi-finals'],
    [2, 'Quart de finale', 'Quarts de finale', 'Quarter-final', 'Quarter-finals'],
    [3, 'Huitième de finale', 'Huitièmes de finale', 'Round of 16', 'Round of 16'],
    [4, 'Seizième de finale', 'Seizièmes de finale', 'Round of 32', 'Round of 32'],
    [5, '32e de finale', '32es de finale', 'Round of 64', 'Round of 64'],
    [6, '64e de finale', '64es de finale', 'Round of 128', 'Round of 128'],
    [7, '128e de finale', '128es de finale', 'Round of 256', 'Round of 256'],
  ])('à %i tours de la fin : %s', (reste, nom, titre, en, titreEn) => {
    const m = tour({ tour: 8 - reste, tours: 8 });

    expect([nomTour(m, 'fr'), titreTour(m, 'fr'), nomTour(m, 'en'), titreTour(m, 'en')]).toEqual([
      nom,
      titre,
      en,
      titreEn,
    ]);
  });

  test('le premier tour d’un tableau de huit tours', () => {
    expect(titreTour(tour({ tour: 1, tours: 8 }), 'fr')).toBe('128es de finale');
  });

  test('au-delà de ce que le moteur produit, le tour est numéroté', () => {
    expect(nomTour(tour({ tour: 1, tours: 9 }), 'fr')).toBe('Tour 1');
  });

  test.each([
    [{ format: 'double' }, 'Finale gagnants', 'Winners final'],
    [{ format: 'simple' }, 'Finale', 'Final'],
    [{ format: 'double', tour: 1, tours: 2 }, 'Demi-finale', 'Semi-final'],
    [{ tableau: 'perdants', tour: 6, tours: 6 }, 'Finale perdants', 'Losers final'],
    [{ tableau: 'perdants', tour: 2, tours: 6 }, 'Perdants, tour 2', 'Losers round 2'],
    [{ tableau: 'grande-finale', tour: 1, tours: 2 }, 'Grande finale', 'Grand final'],
    [{ tableau: 'grande-finale', tour: 2, tours: 2 }, 'Grande finale, second match', 'Grand final reset'],
    [{ tableau: 'petite-finale' }, 'Match pour la 3e place', 'Third-place match'],
    [{ tableau: 'poule', format: 'poules', groupe: 2, journee: 3 }, 'Poule 2, Journée 3', 'Group 2, Matchday 3'],
    [{ tableau: 'poule', format: 'poules', groupe: 2 }, 'Poule 2', 'Group 2'],
    [{ tableau: 'poule', format: 'championnat', groupe: 1, journee: 3 }, 'Journée 3', 'Matchday 3'],
    [{ tableau: 'poule', format: 'championnat', groupe: 1, tour: 4 }, 'Tour 4', 'Round 4'],
    [{ tableau: 'poule', format: 'poules', tour: 2 }, 'Tour 2', 'Round 2'],
  ] as const)('%j : %s', (partiel, fr, en) => {
    expect([nomTour(tour(partiel), 'fr'), nomTour(tour(partiel), 'en')]).toEqual([fr, en]);
    // Seuls les tours à élimination prennent un pluriel
    if ('tableau' in partiel) expect(titreTour(tour(partiel), 'fr')).toBe(fr);
  });
});

describe('camps', () => {
  const equipe: Camp = { ...(joueur('Les Amazones') as Extract<Camp, { slug: string }>), genre: 'team' };

  test.each([
    [joueur('Kpakpato'), 'Kpakpato', 'Kpakpato'],
    [equipe, 'Les Amazones', 'Les Amazones'],
    [{ genre: 'masque' }, 'Joueur non affiché', 'Player not shown'],
    [{ genre: 'exempt' }, 'exempté', 'bye'],
    [{ genre: 'attente', issue: 'vainqueur', match: 12 }, 'vainqueur de M12', 'winner of M12'],
    [{ genre: 'attente', issue: 'perdant', match: 12 }, 'perdant de M12', 'loser of M12'],
    [{ genre: 'attente', issue: null, match: 12 }, 'à déterminer', 'to be decided'],
    [{ genre: 'attente', issue: 'vainqueur', match: null }, 'à déterminer', 'to be decided'],
  ] as [Camp, string, string][])('%j : %s', (camp, fr, en) => {
    expect([nomCamp(camp, 'fr'), nomCamp(camp, 'en')]).toEqual([fr, en]);
  });
});

describe('phrase d’un match', () => {
  test('la phrase du § 8', () => {
    expect(phraseMatch(match(), 'fr')).toBe('M12, quart de finale, Kpakpato 2, Ayaba 1, vainqueur Kpakpato');
    expect(phraseMatch(match(), 'en')).toBe('M12, quarter-final, Kpakpato 2, Ayaba 1, winner Kpakpato');
  });

  test('le vainqueur se lit dans « vainqueur », jamais dans le score', () => {
    expect(phraseMatch(match({ vainqueur: 'b' }), 'fr')).toMatch(/Kpakpato 2, Ayaba 1, vainqueur Ayaba$/);
  });

  test.each([
    ['nul', { score: [1, 1], vainqueur: null }, 'Kpakpato 1, Ayaba 1, match nul', 'Kpakpato 1, Ayaba 1, draw'],
    [
      'en direct',
      { etat: 'en-direct', vainqueur: null },
      'Kpakpato 2, Ayaba 1, en direct',
      'Kpakpato 2, Ayaba 1, live',
    ],
    [
      'en direct sans score',
      { etat: 'en-direct', score: null, vainqueur: null },
      'Kpakpato contre Ayaba, en direct',
      'Kpakpato versus Ayaba, live',
    ],
    [
      'à venir',
      { etat: 'a-venir', score: null, vainqueur: null },
      'Kpakpato contre Ayaba, à venir',
      'Kpakpato versus Ayaba, upcoming',
    ],
    [
      'forfait de a',
      { forfait: 'a', score: null, vainqueur: 'b' },
      'Kpakpato contre Ayaba, forfait de Kpakpato, vainqueur Ayaba',
      'Kpakpato versus Ayaba, forfeit by Kpakpato, winner Ayaba',
    ],
    [
      'forfait de b',
      { forfait: 'b', vainqueur: 'a' },
      'Kpakpato contre Ayaba, forfait de Ayaba, vainqueur Kpakpato',
      'Kpakpato versus Ayaba, forfeit by Ayaba, winner Kpakpato',
    ],
    [
      'forfait sans vainqueur',
      { forfait: 'b', vainqueur: null },
      'Kpakpato contre Ayaba, forfait de Ayaba',
      'Kpakpato versus Ayaba, forfeit by Ayaba',
    ],
    [
      'double forfait',
      { forfait: 'double', score: null, vainqueur: null },
      'Kpakpato contre Ayaba, double forfait',
      'Kpakpato versus Ayaba, double forfeit',
    ],
    [
      'annulé',
      { etat: 'annule', score: null, vainqueur: null },
      'Kpakpato contre Ayaba, annulé',
      'Kpakpato versus Ayaba, cancelled',
    ],
    [
      'terminé sans score',
      { score: null },
      'Kpakpato contre Ayaba, vainqueur Kpakpato',
      'Kpakpato versus Ayaba, winner Kpakpato',
    ],
    ['exempté, camp b', { etat: 'exempte', b: { genre: 'exempt' }, score: null }, 'Kpakpato, exempté', 'Kpakpato, bye'],
    ['exempté, camp a', { etat: 'exempte', a: { genre: 'exempt' }, score: null }, 'Ayaba, exempté', 'Ayaba, bye'],
    [
      'deux exemptés',
      { etat: 'exempte', a: { genre: 'exempt' }, b: { genre: 'exempt' }, score: null },
      'exempté',
      'bye',
    ],
  ] as [string, Partial<MatchServi>, string, string][])('%s', (_cas, partiel, fr, en) => {
    expect(phraseMatch(match(partiel), 'fr')).toBe(`M12, quart de finale, ${fr}`);
    expect(phraseMatch(match(partiel), 'en')).toBe(`M12, quarter-final, ${en}`);
  });

  test('deux camps masqués', () => {
    const masques = match({ a: { genre: 'masque' }, b: { genre: 'masque' } });

    expect(phraseMatch(masques, 'fr')).toBe(
      'M12, quart de finale, Joueur non affiché 2, Joueur non affiché 1, vainqueur Joueur non affiché',
    );
  });
});
