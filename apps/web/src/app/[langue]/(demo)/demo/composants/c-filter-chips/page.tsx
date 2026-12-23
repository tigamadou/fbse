import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Button } from '@/composants/Button/Button';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { adresseAvec, type Parametres } from '@/composants/FilterChips/adresse';
import { FilterChips, type FiltreActif } from '@/composants/FilterChips/FilterChips';
import { choisir } from '@/i18n/dictionnaire';
import { estLangue, localiser } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { en, fr } from './textes';

type Proprietes = { params: Promise<{ langue: string }>; searchParams: Promise<Parametres> };

const CHEMIN = '/demo/composants/c-filter-chips';
const VALEURS = [
  { parametre: 'jeu', valeur: 'tekken-8' },
  { parametre: 'jeu', valeur: 'fc27' },
  { parametre: 'departement', valeur: 'littoral' },
] as const;
const EXEMPLE = { jeu: ['tekken-8', 'fc27'], departement: 'littoral', vue: 'liste' };

export async function generateMetadata({ params }: Pick<Proprietes, 'params'>): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr, en });

  return metadonnees({ langue, chemin: CHEMIN, titre, indexer: false });
}

export default async function DemoFiltres({ params, searchParams }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre, exemples, appliquer, libelles } = choisir(langue, { fr, en });
  const parametres = await searchParams;
  const filtres: FiltreActif[] = VALEURS.filter(({ parametre, valeur }) =>
    [parametres[parametre] ?? []].flat().includes(valeur),
  ).map(({ parametre, valeur }) => ({ parametre, valeur, libelle: libelles[valeur] }));

  return (
    <PageDemo titre={titre} langue={langue}>
      <Exemple titre={exemples.adresse}>
        <div className="c-demo__rangee">
          <FilterChips langue={langue} chemin={CHEMIN} parametres={parametres} filtres={filtres} />
          <Button variante="secondaire" href={localiser(langue, adresseAvec(CHEMIN, EXEMPLE))}>
            {appliquer}
          </Button>
        </div>
      </Exemple>
      <Exemple titre={exemples.long}>
        <FilterChips
          langue={langue}
          chemin={CHEMIN}
          parametres={{ tournoi: 'open' }}
          filtres={[{ parametre: 'tournoi', valeur: 'open', libelle: libelles.long }]}
        />
      </Exemple>
      <Exemple titre={exemples.aucun}>
        <FilterChips langue={langue} chemin={CHEMIN} parametres={{}} filtres={[]} />
      </Exemple>
    </PageDemo>
  );
}
