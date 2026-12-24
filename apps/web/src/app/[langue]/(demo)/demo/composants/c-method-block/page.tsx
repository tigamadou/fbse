import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { MethodBlock } from '@/composants/MethodBlock/MethodBlock';
import { choisir } from '@/i18n/dictionnaire';
import ficheSelectionEn from '@/i18n/dictionnaires/fiche-selection.en';
import ficheSelectionFr from '@/i18n/dictionnaires/fiche-selection.fr';
import { estLangue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { en, fr, methodes } from './textes';

type Proprietes = { params: Promise<{ langue: string }> };

const CHEMIN = '/demo/composants/c-method-block';
const textesDemo = { fr: ficheSelectionFr, en: ficheSelectionEn };

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, textesDemo).demo;

  return metadonnees({ langue, chemin: CHEMIN, titre, indexer: false });
}

export default async function DemoMethodBlock({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre, cas } = choisir(langue, textesDemo).demo;
  const traduites = methodes(choisir(langue, { fr, en }));
  const exemples = [
    ['trois', { ...traduites.trois, langue }],
    ['une', { ...traduites.une, langue }],
    ['cinq', { ...traduites.cinq, langue }],
    ['anglais', { ...methodes(fr).trois, langue: 'fr' }],
  ] as const;

  return (
    <PageDemo titre={titre} langue={langue}>
      {exemples.map(([cle, methode]) => (
        <Exemple key={cle} titre={cas[cle]}>
          <div data-cas={cle}>
            {/* Sous le titre de l'exemple */}
            <MethodBlock methode={methode} langue={langue} niveau={3} />
          </div>
        </Exemple>
      ))}
    </PageDemo>
  );
}
