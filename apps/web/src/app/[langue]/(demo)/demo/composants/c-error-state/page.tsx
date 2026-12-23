import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { ErrorState } from '@/composants/ErrorState/ErrorState';
import type { Parametres } from '@/composants/FilterChips/adresse';
import { choisir } from '@/i18n/dictionnaire';
import { estLangue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { en, fr } from './textes';

type Proprietes = { params: Promise<{ langue: string }>; searchParams: Promise<Parametres> };

const CHEMIN = '/demo/composants/c-error-state';

export async function generateMetadata({ params }: Pick<Proprietes, 'params'>): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr, en });

  return metadonnees({ langue, chemin: CHEMIN, titre, indexer: false });
}

export default async function DemoEtatErreur({ params, searchParams }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = choisir(langue, { fr, en });
  const commun = { langue, chemin: CHEMIN, parametres: await searchParams, niveau: 3 as const };

  return (
    <PageDemo titre={textes.titre} langue={langue}>
      <Exemple titre={textes.exemples.classement}>
        <ErrorState {...commun} titre={textes.erreur} explication={textes.explication} />
      </Exemple>
      <Exemple titre={textes.exemples.long}>
        <ErrorState {...commun} titre={textes.erreurLongue} explication={textes.explicationLongue} />
      </Exemple>
    </PageDemo>
  );
}
