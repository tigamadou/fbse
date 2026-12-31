/** Données fictives du bracket, reprises par les démonstrations et les tests des composants. */
import type { Bracket, Camp, Manche, MatchServi, Tableau } from '@/api/bracket';

type Joueur = Extract<Camp, { genre: 'joueur' | 'team' }>;
export type MatchDetaille = MatchServi & { detail: Manche[] };

/** Les treize joueurs de la maquette, dans l'ordre des têtes de série. */
const NOMS = [
  'Kpakpato',
  'Zangbéto',
  'Ayaba',
  'Mawuena',
  'Sèna',
  'Hadoken229',
  'Agossou',
  'Tchokpon',
  'Kéké',
  'Dah_Fist',
  'Gbèto',
  'Lokossa_K',
  'Vignon',
];

const adresse = (nom: string) =>
  nom
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-');

export function joueur(nom: string, tete: number | null = 1, partiel: Partial<Joueur> = {}): Camp {
  return {
    genre: 'joueur',
    slug: adresse(nom),
    nom,
    nom_civil: null,
    tag: '',
    image: null,
    tete,
    departement: null,
    team: null,
    ...partiel,
  };
}

export function match(partiel: Partial<MatchDetaille> = {}): MatchDetaille {
  return {
    numero: 9,
    tableau: 'gagnants',
    groupe: null,
    tour: 2,
    tours: 4,
    journee: null,
    position: 1,
    manches: 3,
    format: 'double',
    horaire: null,
    poste: '',
    etat: 'termine',
    a: joueur('Kpakpato', 1),
    b: joueur('Ayaba', 8),
    score: [2, 1],
    vainqueur: 'a',
    forfait: '',
    corrige: false,
    suites: { vainqueur: null, perdant: null },
    detail: [],
    ...partiel,
  };
}

export function bracket(partiel: Partial<Bracket> = {}): Bracket {
  return {
    tournoi: {
      slug: 'open-national-tekken-8-etape-3',
      nom: 'Open National Tekken 8 — Étape 3',
      langue: 'fr',
      statut: 'en-direct',
    },
    jeu: 'tekken-8',
    jeux: [{ slug: 'tekken-8', nom: 'Tekken 8', code: 'T8' }],
    phase: 1,
    phases: [{ ordre: 1, format: 'double', manches: 3, finie: false }],
    participants: 13,
    matchs: [],
    groupes: [],
    ...partiel,
  };
}

/** Ordre des têtes de série au premier tour : 1 et 2 ne se croisent qu'en finale. */
function placement(taille: number): number[] {
  let ordre = [1];
  while (ordre.length < taille) ordre = ordre.flatMap((tete) => [tete, ordre.length * 2 + 1 - tete]);
  return ordre;
}

const EXEMPT: Camp = { genre: 'exempt' };

type Sortie = { vainqueur: Camp; perdant: Camp };

/**
 * Tous les matchs d'une double élimination, exemptions et second match de grande finale compris. Le mieux classé gagne
 * toujours.
 */
export function tableauDouble(participants: number): MatchDetaille[] {
  const tours = Math.ceil(Math.log2(participants));
  const taille = 2 ** tours;
  const matchs: MatchDetaille[] = [];
  const tete = (rang: number) =>
    rang > participants ? EXEMPT : joueur(NOMS[rang - 1] ?? `Joueur ${rang}`, rang);

  function jouer(tableau: Tableau, tour: number, sur: number, position: number, a: Camp, b: Camp): Sortie {
    const exempte = a.genre === 'exempt' || b.genre === 'exempt';
    const rang = (camp: Camp) => (camp.genre === 'joueur' ? (camp.tete ?? Infinity) : Infinity);
    const gagne = rang(a) <= rang(b) ? 'a' : 'b';
    const perdues = Math.min(rang(a), rang(b)) % 2;
    matchs.push(
      match({
        numero: matchs.length + 1,
        tableau,
        tour,
        tours: sur,
        position,
        a,
        b,
        etat: exempte ? 'exempte' : 'termine',
        score: exempte ? null : gagne === 'a' ? [2, perdues] : [perdues, 2],
        vainqueur: exempte ? null : gagne,
      }),
    );
    const [vainqueur, perdant] = gagne === 'a' ? [a, b] : [b, a];
    return { vainqueur, perdant };
  }

  /** Un tour entier : un match par paire. */
  const tour = (tableau: Tableau, rang: number, sur: number, paires: [Camp, Camp][]) =>
    paires.map(([a, b], i) => jouer(tableau, rang, sur, i + 1, a, b));
  const deuxADeux = (camps: Camp[]) =>
    Array.from({ length: camps.length / 2 }, (_, i): [Camp, Camp] => [camps[2 * i]!, camps[2 * i + 1]!]);

  const gagnants: Sortie[][] = [];
  let camps = placement(taille).map(tete);
  for (let rang = 1; rang <= tours; rang += 1) {
    gagnants.push(tour('gagnants', rang, tours, deuxADeux(camps)));
    camps = gagnants[rang - 1]!.map(({ vainqueur }) => vainqueur);
  }
  const champion = camps[0]!;

  const sur = 2 * (tours - 1);
  let repeches = gagnants[0]!.map(({ perdant }) => perdant);
  for (let i = 1; i < tours; i += 1) {
    const restants = tour('perdants', 2 * i - 1, sur, deuxADeux(repeches)).map(({ vainqueur }) => vainqueur);
    // Les perdants du tour i + 1 des gagnants entrent en sens inverse, pour éviter une revanche immédiate
    const entrants = gagnants[i]!.map(({ perdant }) => perdant).reverse();
    repeches = tour(
      'perdants',
      2 * i,
      sur,
      restants.map((camp, j): [Camp, Camp] => [camp, entrants[j]!]),
    ).map(({ vainqueur }) => vainqueur);
  }

  const finale = matchs.length + 1;
  jouer('grande-finale', 1, 2, 1, champion, repeches[0]!);
  const enAttente = (issue: 'vainqueur' | 'perdant'): Camp => ({ genre: 'attente', issue, match: finale });
  matchs.push(
    match({
      numero: finale + 1,
      tableau: 'grande-finale',
      tour: 2,
      tours: 2,
      a: enAttente('vainqueur'),
      b: enAttente('perdant'),
      etat: 'a-venir',
      score: null,
      vainqueur: null,
    }),
  );

  return matchs;
}
