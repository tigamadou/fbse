import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { JoinLinks } from '@/composants/JoinLinks/JoinLinks';
import { SharePanel } from '@/composants/SharePanel/SharePanel';
import { choisir } from '@/i18n/dictionnaire';
import communautesEn from '@/i18n/dictionnaires/communautes.en';
import communautesFr from '@/i18n/dictionnaires/communautes.fr';
import { estLangue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { FICHE, lienDemo, liensDemo, sixLiensDemo } from './donnees';

type Proprietes = { params: Promise<{ langue: string }> };

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr: communautesFr, en: communautesEn }).demo.jonction;

  return metadonnees({ langue, chemin: '/demo/composants/c-join-links', titre, indexer: false });
}

export default async function DemoJonction({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { jonction } = choisir(langue, { fr: communautesFr, en: communautesEn }).demo;

  const cas = [
    { repere: 'complet', titre: jonction.cas.complet, liens: liensDemo(jonction.precision) },
    { repere: 'long', titre: jonction.cas.long, liens: sixLiensDemo(jonction.precisionLongue) },
    { repere: 'sans-lien', titre: jonction.cas.sansLien, liens: [] },
  ];

  return (
    <PageDemo titre={jonction.titre} langue={langue}>
      {cas.map(({ repere, titre, liens }) => (
        <Exemple key={repere} titre={titre}>
          <div data-cas={repere}>
            <JoinLinks
              // Les précisions de la démonstration suivent la langue de la page
              communaute={{ ...FICHE, liens, langue }}
              langue={langue}
              partage={<SharePanel lien={lienDemo(jonction.titrePartage, langue)} langue={langue} />}
              signaler="#"
            />
          </div>
        </Exemple>
      ))}
    </PageDemo>
  );
}
