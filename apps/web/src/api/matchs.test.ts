import { expect, test } from 'vitest';
import type { Camp, FicheMatch, MatchServi } from './matchs';

const masque: Camp = { genre: 'masque' };

// @ts-expect-error un camp non affichable ne porte rien d'autre que son genre
const nomme: Camp = { genre: 'masque', nom: 'Kpakpato' };

const complete = {
  numero: 28,
  tableau: 'grande-finale',
  groupe: null,
  tour: 1,
  tours: 2,
  journee: null,
  position: 1,
  manches: 5,
  format: 'double',
  horaire: null,
  poste: '',
  etat: 'a-venir',
  a: masque,
  b: { genre: 'exempt' },
  score: null,
  vainqueur: null,
  forfait: '',
  corrige: false,
  suites: { vainqueur: null, perdant: null },
  tournoi: { slug: 'open', nom: 'Open', langue: 'fr', debut: '2026-10-04' },
  jeu: { slug: 'tekken-8', nom: 'Tekken 8', code: 'TK8' },
  phase: 1,
  detail: [],
  capture: null,
  corrige_le: null,
  precedent: null,
  suivant: null,
  confrontations: null,
} satisfies FicheMatch;

// @ts-expect-error l'arbitre n'est jamais servi
const arbitre: MatchServi = { ...complete, arbitre: 'C. Houngbo' } satisfies MatchServi;

test('une fiche vide est complète, un camp masqué ne porte que son genre', () => {
  expect(complete.detail).toEqual([]);
  expect(Object.keys(masque)).toEqual(['genre']);
  expect(nomme.genre).toBe('masque');
  expect(arbitre.numero).toBe(28);
});
