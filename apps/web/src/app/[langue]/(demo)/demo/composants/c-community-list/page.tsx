import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CommunityList } from '@/composants/CommunityList/CommunityList';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { choisir } from '@/i18n/dictionnaire';
import ficheJeuEn from '@/i18n/dictionnaires/fiche-jeu.en';
import ficheJeuFr from '@/i18n/dictionnaires/fiche-jeu.fr';
import { estLangue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';

type Proprietes = { params: Promise<{ langue: string }> };

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr: ficheJeuFr, en: ficheJeuEn }).demo.communautes;

  return metadonnees({ langue, chemin: '/demo/composants/c-community-list', titre, indexer: false });
}

export default async function DemoCommunautes({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { communautes, donnees } = choisir(langue, { fr: ficheJeuFr, en: ficheJeuEn }).demo;

  const communaute = (rang: number, nom: string, membres: number) => ({ slug: `demo-${rang}`, nom, membres });

  return (
    <PageDemo titre={communautes.titre} langue={langue}>
      <Exemple titre={communautes.cas.liens}>
        <div data-cas="liens">
          <CommunityList
            langue={langue}
            communautes={[
              communaute(1, `${donnees.communaute} 1`, 1200),
              communaute(2, `${donnees.communaute} 2`, 312),
              communaute(3, `${donnees.communaute} 3`, 1),
            ]}
            adresses={['#', '#', '#']}
          />
        </div>
      </Exemple>
      <Exemple titre={communautes.cas.sansLiens}>
        <div data-cas="sans-liens">
          <CommunityList
            langue={langue}
            // La dernière, à zéro membre déclaré, ne porte que son nom
            communautes={[
              communaute(1, donnees.communauteLongue, 86),
              communaute(2, donnees.communaute, 12),
              communaute(3, `${donnees.communaute} 4`, 0),
            ]}
            adresses={[]}
          />
        </div>
      </Exemple>
    </PageDemo>
  );
}
