/** Les tableaux du canevas, plus des classements : ce que la salle peut montrer. */
import type { Bracket, Camp, LigneGroupe } from '@/api/bracket';
import { CAS as TABLEAUX } from '../c-bracket-canvas/cas';
import { bracket, joueur, match } from '../c-bracket-match/donnees';

const ligne = (rang: number, camp: Camp): LigneGroupe => ({
  rang,
  camp,
  joues: 7,
  gagnes: 8 - Math.min(rang, 8),
  nuls: 0,
  perdus: Math.min(rang, 8) - 1,
  manches: [14, 6],
  points: 3 * (8 - Math.min(rang, 8)),
  aleatoire: rang === 3,
});

/** Une poule de huit, deux camps non affichés. */
function poules(): Bracket {
  const lignes = Array.from({ length: 8 }, (_, i) =>
    ligne(i + 1, i === 1 || i === 4 ? { genre: 'masque' } : joueur(`Champion_00${i + 1}`.slice(0, 12), i + 1)),
  );
  return bracket({
    participants: 8,
    phases: [{ ordre: 1, format: 'poules', manches: 3, finie: false }],
    matchs: [
      match({
        tableau: 'poule',
        groupe: 1,
        format: 'poules',
        journee: 2,
        etat: 'en-direct',
        vainqueur: null,
        a: { genre: 'masque' },
        b: { genre: 'masque' },
        score: [1, 0],
      }),
    ],
    groupes: [{ numero: 1, qualifies: 2, lignes }],
  });
}

export const CAS = { ...TABLEAUX, poules };

export type Cas = keyof typeof CAS;

export const lireCas = (valeur: unknown): Cas =>
  typeof valeur === 'string' && Object.hasOwn(CAS, valeur) ? (valeur as Cas) : '13';
