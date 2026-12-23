import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import type { Parametres } from '@/composants/FilterChips/adresse';
import { lirePage } from '@/composants/Pagination/pages';
import { Pagination } from '@/composants/Pagination/Pagination';
import { type Colonne, Table } from '@/composants/Table/Table';
import { lireTri, type Tri } from '@/composants/Table/tri';
import { choisir } from '@/i18n/dictionnaire';
import { formaterNombre } from '@/i18n/formats';
import { estLangue, type Langue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { en, fr } from './textes';
import './demo-table.scss';

type Proprietes = { params: Promise<{ langue: string }>; searchParams: Promise<Parametres> };

type Joueur = {
  rang: number;
  joueur: string;
  departement: string;
  team: string | null;
  tournois: number;
  points: number;
};

const CHEMIN = '/demo/composants/c-table';
const PAR_PAGE = 2;
// Données fictives de la maquette
const JOUEURS: Joueur[] = [
  { rang: 1, joueur: 'Zangbéto', departement: 'Ouémé', team: null, tournois: 9, points: 1284 },
  { rang: 2, joueur: 'Kpakpato', departement: 'Littoral', team: '[CTN] Cotonou Titans', tournois: 11, points: 1210 },
  { rang: 3, joueur: 'Ayaba', departement: 'Atlantique', team: '[AKP] Akpakpa FC', tournois: 8, points: 917 },
  { rang: 4, joueur: 'Mawuena', departement: 'Mono', team: null, tournois: 7, points: 804 },
  { rang: 5, joueur: 'Sèna', departement: 'Ouémé', team: '[PNV] Porto-Novo Vaillants', tournois: 10, points: 788 },
];

const DEFAUT: Tri = { colonne: 'joueur', sens: 'asc' };
const COMPARAISONS: Record<string, (a: Joueur, b: Joueur) => number> = {
  joueur: (a, b) => a.joueur.localeCompare(b.joueur, 'fr'),
  tournois: (a, b) => a.tournois - b.tournois,
  points: (a, b) => a.points - b.points,
};

function colonnesDe(langue: Langue, titres: typeof fr.colonnes, triables: boolean): Colonne<Joueur>[] {
  return [
    { cle: 'rang', titre: titres.rang, rendu: (j) => j.rang, fort: true },
    { cle: 'joueur', titre: titres.joueur, rendu: (j) => j.joueur, enTeteLigne: true, triable: triables },
    { cle: 'departement', titre: titres.departement, rendu: (j) => j.departement },
    { cle: 'team', titre: titres.team, rendu: (j) => j.team ?? '—' },
    {
      cle: 'tournois',
      titre: titres.tournois,
      rendu: (j) => formaterNombre(j.tournois, langue),
      numerique: true,
      triable: triables,
      premierSens: 'desc',
    },
    {
      cle: 'points',
      titre: titres.points,
      rendu: (j) => formaterNombre(j.points, langue),
      numerique: true,
      fort: true,
      triable: triables,
      premierSens: 'desc',
    },
  ];
}

export async function generateMetadata({ params }: Pick<Proprietes, 'params'>): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr, en });

  return metadonnees({ langue, chemin: CHEMIN, titre, indexer: false });
}

export default async function DemoTableau({ params, searchParams }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = choisir(langue, { fr, en });
  const parametres = await searchParams;
  const tri = lireTri(parametres, Object.keys(COMPARAISONS), DEFAUT);
  const ordre = tri.sens === 'asc' ? 1 : -1;
  const page = lirePage(parametres, Math.ceil(JOUEURS.length / PAR_PAGE));
  const lignes = [...JOUEURS]
    .sort((a, b) => ordre * COMPARAISONS[tri.colonne]!(a, b))
    .slice((page - 1) * PAR_PAGE, page * PAR_PAGE);

  return (
    <PageDemo titre={textes.titre} langue={langue}>
      <Exemple titre={textes.exemples.classement}>
        <Table
          id="classement"
          langue={langue}
          chemin={CHEMIN}
          parametres={parametres}
          legende={textes.legende}
          colonnes={colonnesDe(langue, textes.colonnes, true)}
          lignes={lignes}
          cleLigne={(j) => j.joueur}
          tri={tri}
        />
        <div className="p-demo-table__pied">
          <Pagination
            langue={langue}
            chemin={CHEMIN}
            parametres={parametres}
            page={page}
            parPage={PAR_PAGE}
            total={JOUEURS.length}
            nomTotal={textes.joueurs}
          />
        </div>
      </Exemple>
      <Exemple titre={textes.exemples.sansTri}>
        <div data-testid="sans-tri">
          <Table
            id="noms-longs"
            langue={langue}
            chemin={CHEMIN}
            parametres={parametres}
            legende={textes.legendeLongue}
            colonnes={colonnesDe(langue, textes.colonnes, false)}
            lignes={[{ ...JOUEURS[0]!, joueur: textes.nomLong, team: textes.teamLongue }, JOUEURS[3]!]}
            cleLigne={(j) => j.joueur}
          />
        </div>
      </Exemple>
      <Exemple titre={textes.exemples.aucune}>
        <p data-testid="aucune-ligne">{textes.aucune}</p>
      </Exemple>
    </PageDemo>
  );
}
