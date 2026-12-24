import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { JoinBenefits } from '@/composants/JoinBenefits/JoinBenefits';
import { choisir } from '@/i18n/dictionnaire';
import accueilCartesEn from '@/i18n/dictionnaires/accueil-cartes.en';
import accueilCartesFr from '@/i18n/dictionnaires/accueil-cartes.fr';
import { estLangue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';

type Proprietes = { params: Promise<{ langue: string }> };

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr: accueilCartesFr, en: accueilCartesEn }).demo.rejoindre;

  return metadonnees({ langue, chemin: '/demo/composants/c-join-benefits', titre, indexer: false });
}

export default async function DemoRejoindre({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = choisir(langue, { fr: accueilCartesFr, en: accueilCartesEn }).demo.rejoindre;

  return (
    <PageDemo titre={textes.titre} langue={langue}>
      <Exemple titre={textes.deux}>
        <div data-cas="deux">
          <JoinBenefits langue={langue} rejoindre="#rejoindre" enSavoirPlus="#en-savoir-plus" />
        </div>
      </Exemple>
      <Exemple titre={textes.aucune}>
        <JoinBenefits langue={langue} />
      </Exemple>
    </PageDemo>
  );
}
