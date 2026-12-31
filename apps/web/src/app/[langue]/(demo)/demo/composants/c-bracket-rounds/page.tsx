import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { Bracket, FormatPhase, Tableau } from '@/api/bracket';
import { BracketRounds } from '@/composants/BracketRounds/BracketRounds';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { choisir } from '@/i18n/dictionnaire';
import en from '@/i18n/dictionnaires/bracket.en';
import fr from '@/i18n/dictionnaires/bracket.fr';
import { estLangue, localiser } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { bracket, joueur, match, type MatchDetaille, tableauDouble } from '../c-bracket-match/donnees';

type Proprietes = {
  params: Promise<{ langue: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const CHEMIN = '/demo/composants/c-bracket-rounds';

/** Les quarts de la maquette (écran 5b). */
const QUARTS = (
  [
    [9, 'Kpakpato', 1, 'Kéké', 9, [2, 0], 'Poste 10'],
    [10, 'Sèna', 5, 'Mawuena', 4, [1, 2], 'Poste 3'],
    [11, 'Ayaba', 3, 'Gbèto', 11, [2, 0], 'Poste 8'],
    [12, 'Agossou', 7, 'Zangbéto', 2, [1, 2], 'Poste 1'],
  ] as const
).map(([numero, a, teteA, b, teteB, score, poste], i) =>
  match({
    numero,
    position: i + 1,
    a: joueur(a, teteA),
    b: joueur(b, teteB),
    score: [score[0], score[1]],
    vainqueur: score[0] > score[1] ? 'a' : 'b',
    horaire: '2026-10-10T14:00:00Z',
    poste,
  }),
);

/** Toutes les rencontres d'une poule de quatre, en trois journées. */
function poule(groupe: number, format: FormatPhase, premier: number): MatchDetaille[] {
  const noms = ['Kpakpato', 'Zangbéto', 'Ayaba', 'Mawuena'];
  const journees = [
    [
      [0, 3],
      [1, 2],
    ],
    [
      [0, 2],
      [3, 1],
    ],
    [
      [0, 1],
      [2, 3],
    ],
  ];
  return journees.flatMap((rencontres, j) =>
    rencontres.map(([a, b], i) =>
      match({
        numero: premier + 2 * j + i,
        tableau: 'poule',
        format,
        groupe,
        tour: j + 1,
        tours: journees.length,
        journee: j + 1,
        position: i + 1,
        a: joueur(noms[a!]!, a! + 1),
        b: joueur(noms[b!]!, b! + 1),
      }),
    ),
  );
}

const phase = (format: FormatPhase) => [{ ordre: 1, format, manches: 3, finie: false }];

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr, en }).demo.rounds;

  return metadonnees({ langue, chemin: CHEMIN, titre, indexer: false });
}

export default async function DemoBracketTours({ params, searchParams }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = choisir(langue, { fr, en }).demo.rounds;
  const recherche = await searchParams;
  const page = localiser(langue, CHEMIN);

  const double = bracket({
    matchs: tableauDouble(13).map((m) => QUARTS.find(({ numero }) => numero === m.numero) ?? m),
  });
  const cas: { cle: keyof typeof textes & string; donnees: Bracket; tableau: Tableau; tour: number }[] = [
    // Le seul exemple qui suit les liens du composant
    {
      cle: 'double',
      donnees: double,
      tableau: (recherche.tableau ?? 'gagnants') as Tableau,
      tour: recherche.tour === undefined ? 2 : Number(recherche.tour) || 1,
    },
    { cle: 'grandeFinale', donnees: double, tableau: 'grande-finale', tour: 1 },
    {
      cle: 'championnat',
      donnees: bracket({ phases: phase('championnat'), matchs: poule(1, 'championnat', 1) }),
      tableau: 'poule',
      tour: 1,
    },
    {
      cle: 'poules',
      donnees: bracket({
        phases: phase('poules'),
        matchs: [...poule(1, 'poules', 1), ...poule(2, 'poules', 7)],
      }),
      tableau: 'poule',
      tour: 2,
    },
    { cle: 'grand', donnees: bracket({ matchs: tableauDouble(128) }), tableau: 'gagnants', tour: 1 },
    { cle: 'vide', donnees: bracket(), tableau: 'gagnants', tour: 1 },
  ];

  return (
    <PageDemo titre={textes.titre} langue={langue}>
      {cas.map(({ cle, donnees, tableau, tour }) => (
        <Exemple key={cle} titre={textes[cle]}>
          <div data-cas={cle}>
            <BracketRounds
              bracket={donnees}
              langue={langue}
              tableau={tableau}
              tour={tour}
              adresseTour={(t, n) => `${page}?tableau=${t}&tour=${n}`}
              adresseMatch={(numero) => `${page}?match=${numero}`}
            />
          </div>
        </Exemple>
      ))}
    </PageDemo>
  );
}
