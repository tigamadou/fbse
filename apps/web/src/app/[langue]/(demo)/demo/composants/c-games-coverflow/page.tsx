import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { GamesCoverflow } from '@/composants/GamesCoverflow/GamesCoverflow';
import { choisir } from '@/i18n/dictionnaire';
import coverflowEn from '@/i18n/dictionnaires/coverflow.en';
import coverflowFr from '@/i18n/dictionnaires/coverflow.fr';
import { estLangue, localiser } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { deux, longs, sansImage, six, un } from './donnees';
import './demo-coverflow.scss';

type Proprietes = { params: Promise<{ langue: string }> };

const textes = { fr: coverflowFr, en: coverflowEn };

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, textes).demo;

  return metadonnees({ langue, chemin: '/demo/composants/c-games-coverflow', titre, indexer: false });
}

export default async function DemoCoverflow({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { demo } = choisir(langue, textes);
  const exemples = [
    { titre: demo.six, jeux: six, adresses: [localiser(langue, '/demo/composants')] },
    { titre: demo.sansImage, jeux: sansImage, adresses: [] },
    { titre: demo.deux, jeux: deux, adresses: [] },
    { titre: demo.un, jeux: un, adresses: [] },
    { titre: demo.longs, jeux: longs, adresses: [] },
  ];

  return (
    <PageDemo titre={demo.titre} langue={langue}>
      {exemples.map(({ titre, jeux, adresses }) => (
        <Exemple key={titre} titre={titre}>
          <div className="p-demo-coverflow">
            <GamesCoverflow jeux={jeux} langue={langue} adresses={adresses} />
          </div>
        </Exemple>
      ))}
    </PageDemo>
  );
}
