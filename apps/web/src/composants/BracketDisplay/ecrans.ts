/** Découpe une phase en écrans lisibles de loin : trois colonnes de quatre matchs, ou dix lignes de classement. */
import type { Bracket, LigneGroupe, MatchServi, Tableau } from '@/api/bracket';

export type Ecran =
  | { genre: 'tableau'; tableau: Tableau; matchs: MatchServi[][] }
  | { genre: 'groupe'; numero: number; lignes: LigneGroupe[] };

const COLONNES = 3;
const PAR_COLONNE = 4;
const LIGNES = 10;
const TABLEAUX: Tableau[] = ['gagnants', 'perdants', 'grande-finale', 'petite-finale'];

const aJouer = (m: MatchServi) => m.etat === 'a-venir' || m.etat === 'en-direct';
const enDirect = (m: MatchServi) => m.etat === 'en-direct';
const jouable = (m: MatchServi) => m.etat !== 'exempte';

function tranches<T>(liste: T[], taille: number): T[][] {
  return Array.from({ length: Math.ceil(liste.length / taille) }, (_, i) => liste.slice(i * taille, (i + 1) * taille));
}

/** Ce qui reste à jouer, le direct d'abord ; tout fini, le repli. */
function retenir<T>(ecrans: T[], matchs: (ecran: T) => MatchServi[], repli: T[]): T[] {
  const restants = ecrans.filter((e) => matchs(e).some(aJouer));
  const rang = (e: T) => (matchs(e).some(enDirect) ? 0 : 1);
  return restants.length > 0 ? restants.sort((a, b) => rang(a) - rang(b)) : repli;
}

/** Les écrans d'une fenêtre de trois tours au plus : des branches entières, côte à côte tant qu'elles tiennent. */
function fenetre(matchs: MatchServi[], tours: number[]): MatchServi[][][] {
  const places = new Set<number>();
  const vide = () => tours.map((): MatchServi[] => []);

  const branche = (racine: MatchServi) => {
    const colonnes = vide();
    const ajouter = (m: MatchServi) => {
      places.add(m.numero);
      if (jouable(m)) colonnes[tours.indexOf(m.tour)]!.push(m);
      matchs.filter((source) => source.suites.vainqueur === m.numero && source.tour < m.tour).forEach(ajouter);
    };
    ajouter(racine);
    return colonnes;
  };

  const branches = matchs.filter((m) => m.tour === tours.at(-1)).map(branche);
  // Sans liaison vers un match de la fenêtre : seuls, à la suite
  for (const m of matchs) if (!places.has(m.numero)) branches.push(branche(m));

  const ecrans = [vide()];
  for (const colonnes of branches) {
    let courant = ecrans.at(-1)!;
    const deborde = colonnes.some((c, i) => courant[i]!.length + c.length > PAR_COLONNE);
    if (deborde && courant.some((c) => c.length > 0)) ecrans.push((courant = vide()));
    colonnes.forEach((c, i) => courant[i]!.push(...c));
  }

  return ecrans
    .flatMap((colonnes) => {
      const parts = colonnes.map((c) => tranches(c, PAR_COLONNE));
      const nombre = Math.max(...parts.map((p) => p.length));
      return Array.from({ length: nombre }, (_, i) => parts.flatMap((p) => (p[i] ? [p[i]] : [])));
    })
    .filter((colonnes) => colonnes.length > 0);
}

function tableaux(matchs: MatchServi[]): Extract<Ecran, { genre: 'tableau' }>[] {
  return TABLEAUX.flatMap((tableau) => {
    const liste = matchs
      .filter((m) => m.tableau === tableau)
      .sort((a, b) => a.tour - b.tour || a.position - b.position);
    const tours = [...new Set(liste.map((m) => m.tour))];
    // Comptées depuis la fin : le dernier écran porte les trois derniers tours
    const fenetres = tranches([...tours].reverse(), COLONNES)
      .map((t) => t.reverse())
      .reverse();

    return fenetres.flatMap((t) =>
      fenetre(
        liste.filter((m) => t.includes(m.tour)),
        t,
      ).map((colonnes) => ({ genre: 'tableau' as const, tableau, matchs: colonnes })),
    );
  });
}

export function ecrans({ matchs, groupes }: Pick<Bracket, 'matchs' | 'groupes'>): Ecran[] {
  if (groupes.length === 0) {
    const tous = tableaux(matchs);
    const finale =
      tous.findLast((e) => e.tableau === 'grande-finale') ?? tous.findLast((e) => e.tableau === 'gagnants');
    return retenir(tous, (e) => e.matchs.flat(), finale ? [finale] : []);
  }

  // Un championnat n'a qu'un classement, que ses matchs nomment ou non
  const matchsDe = (numero: number) => matchs.filter((m) => groupes.length === 1 || m.groupe === numero);
  const tous = groupes.flatMap(({ numero, lignes }) =>
    tranches(lignes, LIGNES).map((part) => ({ genre: 'groupe' as const, numero, lignes: part })),
  );
  return retenir(tous, (e) => matchsDe(e.numero), [...tous]);
}
