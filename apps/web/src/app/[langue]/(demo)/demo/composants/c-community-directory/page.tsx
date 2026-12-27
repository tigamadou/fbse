import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CommunityDirectory } from '@/composants/CommunityDirectory/CommunityDirectory';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { choisir } from '@/i18n/dictionnaire';
import communautesEn from '@/i18n/dictionnaires/communautes.en';
import communautesFr from '@/i18n/dictionnaires/communautes.fr';
import { estLangue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { communautesDemo } from './donnees';

type Proprietes = { params: Promise<{ langue: string }> };

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr: communautesFr, en: communautesEn }).demo.annuaire;

  return metadonnees({ langue, chemin: '/demo/composants/c-community-directory', titre, indexer: false });
}

export default async function DemoAnnuaireCommunautes({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { annuaire } = choisir(langue, { fr: communautesFr, en: communautesEn }).demo;

  return (
    <PageDemo titre={annuaire.titre} langue={langue}>
      <Exemple titre={annuaire.cas}>
        <div data-cas="annuaire">
          <CommunityDirectory
            langue={langue}
            communautes={communautesDemo(annuaire.nomLong)}
            // Aucune fiche réelle ; la dernière communauté n'en a pas
            adresse={(slug) => (slug === 'nom-long' ? undefined : '#')}
          />
        </div>
      </Exemple>
    </PageDemo>
  );
}
