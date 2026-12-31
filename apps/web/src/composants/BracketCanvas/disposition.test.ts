import { expect, test } from 'vitest';
import { disposer, NOEUD, type Noeud, PAS } from './disposition';
import { doubleElimination, eliminationSimple } from './fabrique';

const chevauchements = (noeuds: Noeud[], hauteur: number = NOEUD.hauteur) =>
  noeuds.flatMap((a, i) =>
    noeuds
      .slice(i + 1)
      .filter((b) => Math.abs(a.x - b.x) < NOEUD.largeur && Math.abs(a.y - b.y) < hauteur)
      .map((b) => `M${a.numero} / M${b.numero}`),
  );

test.each([2, 3, 8, 13, 16, 128, 256])('%i joueurs : matchs placés sans chevauchement', (participants) => {
  const { matchs } = doubleElimination(participants);
  const { noeuds, largeur, hauteur } = disposer(matchs);

  expect(noeuds.map(({ numero }) => numero).sort((a, b) => a - b)).toEqual(matchs.map(({ numero }) => numero));
  expect(chevauchements(noeuds)).toEqual([]);
  for (const n of noeuds) {
    expect(n.x + NOEUD.largeur).toBeLessThanOrEqual(largeur);
    expect(n.y).toBeGreaterThanOrEqual(0);
    expect(n.y + NOEUD.hauteur).toBeLessThanOrEqual(hauteur);
  }
});

test('des cartes agrandies ne se chevauchent pas', () => {
  const { noeuds } = disposer(doubleElimination(13).matchs, 190);

  expect(chevauchements(noeuds, 190)).toEqual([]);
});

test('une colonne par tour, au pas fixe', () => {
  const { matchs } = doubleElimination(13);
  const { noeuds } = disposer(matchs);
  const gagnants = matchs.filter((m) => m.tableau === 'gagnants');

  for (const m of gagnants) {
    expect(noeuds.find((n) => n.numero === m.numero)!.x).toBe((m.tour - 1) * PAS.x);
  }
});

test('un match se place entre ses deux sources', () => {
  const { matchs } = doubleElimination(13);
  const { noeuds } = disposer(matchs);
  const y = (numero: number) => noeuds.find((n) => n.numero === numero)!.y;

  for (const m of matchs.filter((m) => m.tableau === 'gagnants' && m.tour > 1)) {
    const [a, b] = matchs.filter((source) => source.tableau === 'gagnants' && source.suites.vainqueur === m.numero);
    expect(y(m.numero)).toBe((y(a!.numero) + y(b!.numero)) / 2);
  }
});

test('perdants sous les gagnants, grande finale à droite entre les deux finales', () => {
  const { matchs } = doubleElimination(13);
  const { noeuds, titres } = disposer(matchs);
  const noeud = (numero: number) => noeuds.find((n) => n.numero === numero)!;
  const de = (tableau: string) => matchs.filter((m) => m.tableau === tableau).map((m) => noeud(m.numero));

  expect(Math.min(...de('perdants').map(({ y }) => y))).toBeGreaterThan(
    Math.max(...de('gagnants').map(({ y }) => y + NOEUD.hauteur)),
  );
  const [grande, second] = de('grande-finale');
  const droite = Math.max(...[...de('gagnants'), ...de('perdants')].map(({ x }) => x));
  const finales = matchs.filter((m) => m.suites.vainqueur === grande!.numero).map((m) => noeud(m.numero).y);
  expect(grande!.x).toBeGreaterThan(droite);
  expect(second).toMatchObject({ x: grande!.x + PAS.x, y: grande!.y });
  expect(grande!.y).toBe((finales[0]! + finales[1]!) / 2);
  expect(titres.filter(({ genre }) => genre === 'tableau').map(({ match }) => noeud(match).y)).toHaveLength(2);
});

test('simple avec petite finale : sous la finale, sans trait vers elle', () => {
  const { matchs } = eliminationSimple(8, true);
  const { noeuds, traits, titres } = disposer(matchs);
  const [finale, petite] = [noeuds[6]!, noeuds[7]!];

  expect(petite.x).toBe(finale.x);
  expect(petite.y).toBeGreaterThan(finale.y + NOEUD.hauteur);
  expect(traits.match(/M/g)).toHaveLength(6);
  expect(titres).toContainEqual(expect.objectContaining({ genre: 'tour', match: 8, x: petite.x }));
});

test('un trait va du milieu droit d’une carte au milieu gauche de la suivante', () => {
  const { traits } = disposer(eliminationSimple(4).matchs);

  expect(traits.split(' M')[0]).toBe('M196 102H222V146H248');
});

test('sans liaisons, les matchs se placent par leur position', () => {
  const matchs = eliminationSimple(4).matchs.map((m) => ({ ...m, suites: { vainqueur: null, perdant: null } }));
  const { noeuds, traits } = disposer(matchs);

  expect(traits).toBe('');
  expect(chevauchements(noeuds)).toEqual([]);
});

test('les exemptés sont marqués', () => {
  const { noeuds } = disposer(doubleElimination(13).matchs);

  expect(noeuds.filter(({ exempt }) => exempt).map(({ numero }) => numero)).toContain(1);
});

test('sans match, rien', () => {
  expect(disposer([])).toEqual({ noeuds: [], traits: '', titres: [], largeur: 0, hauteur: 0 });
});

test('la dernière colonne garde sa marge : un titre plus large que la carte y tient', () => {
  const { noeuds, largeur } = disposer(doubleElimination(13).matchs);

  expect(largeur).toBe(Math.max(...noeuds.map(({ x }) => x)) + PAS.x);
});
