/** Place les matchs d'une phase à élimination, en pixels du tableau à l'échelle 1. */
import type { MatchServi, Tableau } from '@/api/bracket';

/** La hauteur est celle d'une carte à la taille de texte par défaut : agrandie, `disposer` la reçoit. */
export const NOEUD = { largeur: 196, hauteur: 80 } as const;
export const PAS = { x: 248, y: 88 } as const;
const TITRE_TABLEAU = 28;
const TITRE_TOUR = 24;
const ECART_SECTIONS = 32;
/** Du bas de la carte au milieu de son cadre, où partent les traits (l’en-tête est au-dessus). */
const TRAIT = 30;

export type Noeud = { numero: number; x: number; y: number; exempt: boolean };
export type Titre = { x: number; y: number; match: number; genre: 'tableau' | 'tour' };
export type Disposition = { noeuds: Noeud[]; traits: string; titres: Titre[]; largeur: number; hauteur: number };

export function disposer(matchs: MatchServi[], hauteur: number = NOEUD.hauteur): Disposition {
  const pas = Math.max(PAS.y, hauteur + PAS.y - NOEUD.hauteur);
  const places = new Map<number, Noeud>();
  const titres: Titre[] = [];
  let bas = 0;

  const du = (tableau: Tableau) =>
    matchs.filter((m) => m.tableau === tableau).sort((a, b) => a.tour - b.tour || a.position - b.position);
  const sources = (m: MatchServi) =>
    matchs.flatMap((source) => (source.suites.vainqueur === m.numero ? (places.get(source.numero) ?? []) : []));
  const moyenne = (noeuds: Noeud[]) => noeuds.reduce((somme, { y }) => somme + y, 0) / noeuds.length;
  const poser = (m: MatchServi, x: number, y: number) => {
    places.set(m.numero, { numero: m.numero, x, y, exempt: m.etat === 'exempte' });
    bas = Math.max(bas, y + hauteur);
  };

  for (const tableau of ['gagnants', 'perdants'] as const) {
    const liste = du(tableau);
    const premier = liste[0];
    if (!premier) continue;
    const haut = bas ? bas + ECART_SECTIONS : 0;
    const origine = haut + TITRE_TABLEAU + TITRE_TOUR;
    titres.push({ x: 0, y: haut, match: premier.numero, genre: 'tableau' });

    let tour = 0;
    for (const m of liste) {
      const x = (m.tour - 1) * PAS.x;
      if (m.tour !== tour) titres.push({ x, y: haut + TITRE_TABLEAU, match: m.numero, genre: 'tour' });
      tour = m.tour;
      // Entre les matchs du même tableau qui y mènent ; sans eux, à sa position
      const amont = sources(m).filter((n) => n.x < x);
      poser(m, x, amont.length > 0 ? moyenne(amont) : origine + (m.position - 1) * pas);
    }
  }

  // À droite des deux tableaux, entre leurs finales ; le second match à la suite
  const droite = Math.max(0, ...Array.from(places.values(), ({ x }) => x + PAS.x));
  du('grande-finale').forEach((m, i) => {
    const amont = i === 0 ? sources(m) : [];
    const premiere = places.get(du('grande-finale')[0]!.numero);
    const x = droite + i * PAS.x;
    const y = premiere ? premiere.y : amont.length > 0 ? moyenne(amont) : TITRE_TOUR;
    titres.push({ x, y: y - TITRE_TOUR, match: m.numero, genre: 'tour' });
    poser(m, x, y);
  });

  const finale = du('gagnants').at(-1);
  for (const m of du('petite-finale')) {
    const sous = finale && places.get(finale.numero);
    const x = sous?.x ?? 0;
    const y = (sous ? sous.y + pas : 0) + TITRE_TOUR;
    titres.push({ x, y: y - TITRE_TOUR, match: m.numero, genre: 'tour' });
    poser(m, x, y);
  }

  const noeuds = Array.from(places.values());
  const traits = matchs
    .flatMap((m) => {
      const de = places.get(m.numero);
      const vers = m.suites.vainqueur === null ? undefined : places.get(m.suites.vainqueur);
      if (!de || !vers || vers.x <= de.x) return [];
      const [x1, y1, x2, y2] = [de.x + NOEUD.largeur, de.y + hauteur - TRAIT, vers.x, vers.y + hauteur - TRAIT];
      // Le coude est juste avant la carte d'arrivée : le trait ne passe sur aucune autre colonne
      return [`M${x1} ${y1}H${x2 - (PAS.x - NOEUD.largeur) / 2}V${y2}H${x2}`];
    })
    .join(' ');

  return {
    noeuds,
    traits,
    titres,
    // La dernière colonne garde sa marge : un titre plus large que la carte y tient
    largeur: noeuds.length > 0 ? Math.max(...noeuds.map(({ x }) => x + PAS.x)) : 0,
    hauteur: bas,
  };
}
