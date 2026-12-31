/** Tableaux de N participants, avec leurs liaisons : repris par les tests et les démonstrations. */
import type { Bracket } from '@/api/bracket';
import {
  bracket,
  joueur,
  match,
  type MatchDetaille,
  tableauDouble,
} from '@/app/[langue]/(demo)/demo/composants/c-bracket-match/donnees';

/** Chaque vainqueur va au match suivant de son tableau ; les finales mènent à la grande finale. */
function lier(matchs: MatchDetaille[]): MatchDetaille[] {
  const trouver = (tableau: string, tour: number, position: number) =>
    matchs.find((m) => m.tableau === tableau && m.tour === tour && m.position === position);
  const grandeFinale = trouver('grande-finale', 1, 1);

  return matchs.map((m) => {
    if (m.tableau !== 'gagnants' && m.tableau !== 'perdants') return m;
    // Dans le tableau des perdants, un tour impair garde sa taille au tour suivant
    const position = m.tableau === 'perdants' && m.tour % 2 === 1 ? m.position : Math.ceil(m.position / 2);
    const suivant = trouver(m.tableau, m.tour + 1, position) ?? grandeFinale;
    return { ...m, suites: { vainqueur: suivant?.numero ?? null, perdant: null } };
  });
}

export function doubleElimination(participants: number): Bracket {
  return bracket({ participants, matchs: lier(tableauDouble(participants)) });
}

export function eliminationSimple(participants: number, petiteFinale = false): Bracket {
  const gagnants = lier(tableauDouble(participants).filter((m) => m.tableau === 'gagnants')).map(
    (m): MatchDetaille => ({ ...m, format: 'simple' }),
  );
  const troisieme = match({
    numero: gagnants.length + 1,
    tableau: 'petite-finale',
    format: 'simple',
    tour: 1,
    tours: 1,
    etat: 'a-venir',
    score: null,
    vainqueur: null,
    a: joueur('Mawuena', 4),
    b: joueur('Ayaba', 3),
  });

  return bracket({
    participants,
    phases: [{ ordre: 1, format: 'simple', manches: 3, finie: false }],
    matchs: petiteFinale ? [...gagnants, troisieme] : gagnants,
  });
}

/** Le même tableau, des matchs remplacés par leur numéro. */
export function avec(donnees: Bracket, remplacements: Record<number, Partial<MatchDetaille>>): Bracket {
  return { ...donnees, matchs: donnees.matchs.map((m) => ({ ...m, ...remplacements[m.numero] })) };
}
