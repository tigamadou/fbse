import { expect, test } from 'vitest';
import type { Bracket, Camp, MatchServi } from './bracket';

const joueur = {
  genre: 'joueur',
  slug: 'kpakpato',
  nom: 'Kpakpato',
  nom_civil: null,
  tag: '',
  image: null,
  tete: 1,
  departement: null,
  team: null,
} satisfies Camp;

const match = {
  numero: 1,
  tableau: 'gagnants',
  groupe: null,
  tour: 1,
  tours: 1,
  journee: null,
  position: 1,
  manches: 3,
  format: 'simple',
  horaire: null,
  poste: '',
  etat: 'termine',
  a: joueur,
  b: { genre: 'masque' },
  score: [2, 1],
  vainqueur: 'a',
  forfait: '',
  corrige: false,
  suites: { vainqueur: null, perdant: null },
} satisfies MatchServi;

test('un bracket complet suit le contrat du § 16', () => {
  const bracket = {
    tournoi: { slug: 'open', nom: 'Open', langue: 'fr', statut: 'en-direct' },
    jeu: 'tekken-8',
    jeux: [{ slug: 'tekken-8', nom: 'Tekken 8', code: 'T8' }],
    phase: 1,
    phases: [{ ordre: 1, format: 'simple', manches: 3, finie: true }],
    participants: 2,
    matchs: [{ ...match, detail: [{ ordre: 1, score: [3, 2], personnages: ['Jin', 'Reina'], vainqueur: 'a' }] }],
    groupes: [
      {
        numero: 1,
        qualifies: 2,
        lignes: [
          {
            rang: 1,
            camp: joueur,
            joues: 1,
            gagnes: 1,
            nuls: 0,
            perdus: 0,
            manches: [2, 1],
            points: 3,
            aleatoire: false,
          },
        ],
      },
    ],
  } satisfies Bracket;

  expect(bracket.matchs).toHaveLength(1);
});

test('un camp masqué ne porte rien d’autre que son genre', () => {
  // @ts-expect-error aucun nom sur un camp non affichable
  const camp: Camp = { genre: 'masque', nom: 'x' };

  expect(camp.genre).toBe('masque');
});
