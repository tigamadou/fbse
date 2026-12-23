import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { EmptyState } from '@/composants/EmptyState/EmptyState';
import { adresseAvec, type Parametres } from '@/composants/FilterChips/adresse';
import { choisir } from '@/i18n/dictionnaire';
import { estLangue, localiser } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { en, fr } from './textes';

type Proprietes = { params: Promise<{ langue: string }>; searchParams: Promise<Parametres> };

const CHEMIN = '/demo/composants/c-empty-state';

export async function generateMetadata({ params }: Pick<Proprietes, 'params'>): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr, en });

  return metadonnees({ langue, chemin: CHEMIN, titre, indexer: false });
}

export default async function DemoEtatVide({ params, searchParams }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = choisir(langue, { fr, en });
  const sansFiltres = adresseAvec(CHEMIN, await searchParams, { jeu: null, departement: null, page: null });
  const action = { libelle: textes.effacer, href: localiser(langue, sansFiltres) };

  return (
    <PageDemo titre={textes.titre} langue={langue}>
      <Exemple titre={textes.exemples.action}>
        <EmptyState niveau={3} titre={textes.vide} explication={textes.explication} action={action} />
      </Exemple>
      <Exemple titre={textes.exemples.sans}>
        <EmptyState niveau={3} titre={textes.vide} explication={textes.explication} />
      </Exemple>
      <Exemple titre={textes.exemples.long}>
        <EmptyState niveau={3} titre={textes.videLong} explication={textes.explicationLongue} />
      </Exemple>
    </PageDemo>
  );
}
