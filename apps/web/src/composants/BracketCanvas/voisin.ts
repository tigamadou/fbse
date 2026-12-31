/** Le match atteint au clavier depuis un autre : les exemptés sont sautés. */
import type { Noeud } from './disposition';

export type Touche = 'ArrowUp' | 'ArrowDown' | 'ArrowLeft' | 'ArrowRight' | 'Home' | 'End';

export function voisin(noeuds: Noeud[], numero: number, touche: Touche): number {
  const depart = noeuds.find((n) => n.numero === numero);
  if (!depart) return numero;
  const jouables = noeuds.filter((n) => !n.exempt);
  const colonne = jouables.filter((n) => n.x === depart.x).sort((a, b) => a.y - b.y);
  const rang = colonne.findIndex((n) => n.numero === numero);

  const versColonne = (sens: 1 | -1) => {
    const cote = jouables.filter((n) => (n.x - depart.x) * sens > 0);
    const proche = Math.min(...cote.map((n) => (n.x - depart.x) * sens));
    return cote
      .filter((n) => (n.x - depart.x) * sens === proche)
      .sort((a, b) => Math.abs(a.y - depart.y) - Math.abs(b.y - depart.y))[0];
  };

  const cible = {
    ArrowUp: () => colonne[rang - 1],
    ArrowDown: () => colonne[rang + 1],
    ArrowLeft: () => versColonne(-1),
    ArrowRight: () => versColonne(1),
    Home: () => colonne[0],
    End: () => colonne.at(-1),
  }[touche]();

  return cible?.numero ?? numero;
}
